import type { FolioWorld, PersonEntity } from "../entities/types";
import type {
  FolioScene,
  SceneEvent,
  SceneObject,
  SceneParticipant,
} from "../scenes/types";
import { pickObject, pickParticipant } from "../scenes/constraints";
import {
  colophonText,
  createDiscourse,
  relicPhrase,
  realizeCausation,
  realizeMotifTurn,
  realizeTestimony,
  ritualTerm,
  sceneObjectRef,
  sceneParticipantRef,
} from "../grammar/realize";
import {
  articleFor,
  listJoin,
  pluralize,
  question,
  sentence,
  stripTerminal,
  titleCase,
  weightedPick,
} from "../grammar/text";
import { animalBases, architectural, plantBases } from "../lexicon/domains";
import type {
  AnnotationEntry,
  DocumentFamily,
  FolioMetadata,
  ManuscriptBlock,
  SigilRole,
} from "../../generation/model";
import type { Rng } from "../../generation/rng";

export interface DocumentPlan {
  variant: string;
  blocks: ManuscriptBlock[];
  annotations: AnnotationEntry[];
  lengthTier: PageLengthTier;
  commentaryBlocks: number;
}

type PageLengthTier = "single" | "brief" | "moderate" | "commented" | "full";

type Writer = (
  meta: FolioMetadata,
  rng: Rng,
  world: FolioWorld,
  scene: FolioScene,
) => DocumentPlan;

interface FamilyContext {
  meta: FolioMetadata;
  rng: Rng;
  world: FolioWorld;
  scene: FolioScene;
}

interface Variant<TState = unknown> {
  id: string;
  weight: number;
  create(ctx: FamilyContext): TState;
  blocks(ctx: FamilyContext, state: TState): ManuscriptBlock[];
  annotations?: (ctx: FamilyContext, state: TState) => AnnotationEntry[];
}

const para = (id: string, text: string, dropcap = false): ManuscriptBlock => ({
  id,
  type: "paragraph",
  text: sentence(text),
  dropcap,
});

const rubric = (
  id: string,
  text: string,
  sigilRole: SigilRole,
): ManuscriptBlock => ({
  id,
  type: "rubric",
  text: titleCase(text),
  sigilRole,
});

const quote = (id: string, speaker: string, text: string): ManuscriptBlock => ({
  id,
  type: "quotation",
  speaker: titleCase(speaker),
  text: sentence(text),
});

const verse = (
  id: string,
  lines: readonly string[],
  refrain?: string,
): ManuscriptBlock => ({
  id,
  type: "verse",
  lines: lines.map((line) => stripTerminal(line)),
  refrain: refrain ? stripTerminal(refrain) : undefined,
});

const item = (id: string, text: string, sigilRole: SigilRole) => ({
  id,
  text: sentence(text),
  sigilRole,
});

function anchor(
  block: ManuscriptBlock,
  id: string,
  sigilRole: SigilRole,
): ManuscriptBlock {
  if (
    block.type === "paragraph" ||
    block.type === "verse" ||
    block.type === "genealogy"
  ) {
    return {
      ...block,
      anchors: [{ id, blockId: block.id, label: sigilRole, sigilRole }],
    };
  }
  return block;
}

function addition(
  block: ManuscriptBlock,
  id: string,
  text: string,
): ManuscriptBlock {
  return block.type === "paragraph"
    ? {
        ...block,
        additions: [
          {
            id,
            text: sentence(text),
            annotationId: `${id}-annotation`,
            sigilRole: "canonical-interpolation",
          },
        ],
      }
    : block;
}

function foot(
  id: string,
  blockId: string,
  kind: AnnotationEntry["kind"],
  handId: string,
  sigilRole: SigilRole,
  text: string,
): AnnotationEntry {
  return {
    id,
    targetBlockId: blockId,
    anchorId: `${id}-anchor`,
    textualLayer:
      kind === "dissent"
        ? "dissent"
        : kind === "correction"
          ? "correction"
          : kind === "complaint"
            ? "complaint"
            : "witness",
    canonicalStatus: "noncanonical",
    handId,
    kind,
    sigilRole,
    text: sentence(text),
    placement: "footnote",
    accessibleDescription: `${kind.replace("-", " ")} note`,
  };
}

function acceptedAnnotation(
  id: string,
  blockId: string,
  text = "The receiving hand admits the added clause into the read copy.",
): AnnotationEntry {
  return {
    id,
    targetBlockId: blockId,
    textualLayer: "recognized-later",
    canonicalStatus: "accepted-interpolation",
    handId: "hand-later",
    kind: "canonical-addition",
    sigilRole: "canonical-interpolation",
    text: sentence(text),
    placement: "inline",
    accessibleDescription: "canonical later addition",
  };
}

function colophon(
  m: FolioMetadata,
  rng: Rng,
  world: FolioWorld,
): ManuscriptBlock {
  return {
    id: "colophon-1",
    type: "colophon",
    handId: "hand-original",
    signature: m.scribe,
    text: sentence(colophonText(rng, world)),
  };
}

function sceneParticipant(
  ctx: FamilyContext,
  id = ctx.scene.lexicalBindings.keyParticipantId,
): SceneParticipant {
  return (
    ctx.scene.participants.find((participant) => participant.id === id) ??
    ctx.scene.participants[0]
  );
}

function sceneObject(
  ctx: FamilyContext,
  id = ctx.scene.lexicalBindings.keyObjectId,
): SceneObject {
  return (
    ctx.scene.objects.find((objectItem) => objectItem.id === id) ??
    ctx.scene.objects[0]
  );
}

function sceneEvent(ctx: FamilyContext, index: number): SceneEvent {
  return ctx.scene.events[index] ?? ctx.scene.events[0];
}

function pageLengthTier(ctx: FamilyContext): PageLengthTier {
  return weightedPick(ctx.rng, [
    { weight: 10, value: "single" },
    { weight: 22, value: "brief" },
    { weight: 32, value: "moderate" },
    { weight: 24, value: "commented" },
    { weight: 12, value: "full" },
  ]);
}

function firstSentence(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const first = clean.split(/(?<=[.!?])\s+/)[0] ?? clean;
  return sentence(first);
}

function textFromBlock(block: ManuscriptBlock): string {
  if (block.type === "paragraph") return block.text;
  if (block.type === "quotation") return `${block.speaker} said, ${block.text}`;
  if (block.type === "verse") return block.lines[0] ?? block.refrain ?? "";
  if (block.type === "list") return block.items[0]?.text ?? "";
  if (block.type === "rubric") return block.text;
  if (block.type === "genealogy") {
    const first = block.people[0];
    return first
      ? `${first.name} is remembered${first.title ? ` as ${first.title}` : ""}`
      : "";
  }
  if (block.type === "lacuna") return `The page is damaged where ${block.reason}`;
  return "";
}

function singleSentenceBlock(blocks: readonly ManuscriptBlock[]): ManuscriptBlock {
  const source =
    blocks.find((block) => block.type !== "colophon" && block.type !== "illustration") ??
    blocks[0];
  return {
    id: "single-sentence-1",
    type: "paragraph",
    text: firstSentence(source ? textFromBlock(source) : "The surviving leaf says nothing more"),
  };
}

function canonicalBlocks(blocks: readonly ManuscriptBlock[]): ManuscriptBlock[] {
  return blocks.filter(
    (block) => block.type !== "colophon" && block.type !== "illustration",
  );
}

function colophonBlocks(blocks: readonly ManuscriptBlock[]): ManuscriptBlock[] {
  return blocks.filter((block) => block.type === "colophon");
}

function anchorsIn(blocks: readonly ManuscriptBlock[]): Set<string> {
  const ids = new Set<string>();
  for (const block of blocks) {
    if ("anchors" in block)
      for (const anchorItem of block.anchors ?? []) ids.add(anchorItem.id);
  }
  return ids;
}

function pruneAnnotations(
  annotations: readonly AnnotationEntry[],
  blocks: readonly ManuscriptBlock[],
): AnnotationEntry[] {
  const blockIds = new Set(blocks.map((block) => block.id));
  const anchorIds = anchorsIn(blocks);
  return annotations.filter((annotation) => {
    if (annotation.targetBlockId && !blockIds.has(annotation.targetBlockId))
      return false;
    if (annotation.placement === "footnote")
      return annotation.anchorId ? anchorIds.has(annotation.anchorId) : false;
    return true;
  });
}

function sceneDevelopmentBlocks(
  ctx: FamilyContext,
  variantId: string,
): ManuscriptBlock[] {
  const protagonist = sceneParticipant(ctx);
  const witness = pickParticipant(ctx.rng, ctx.scene, {
    canPerform: "testify",
    excludeIds: [protagonist.id],
  });
  const objectItem = pickObject(ctx.rng, ctx.scene, {
    compatibleWith: "carry",
    anyTags: ["ritual", "legal", "resource"],
  });
  const firstEvent = sceneEvent(ctx, 0);
  const secondEvent = sceneEvent(ctx, 1);
  const motif = ctx.scene.motifs[0];
  const contradiction = ctx.scene.contradictions[0];
  const revelation = ctx.scene.availableRevelations[0];
  const discourse = createDiscourse();
  const protagonistRef = sceneParticipantRef(protagonist, discourse, ctx.rng);
  const objectRef = sceneObjectRef(objectItem, discourse, ctx.rng);
  const commonBlocks: ManuscriptBlock[] = [
    para(
      "scene-p-1",
      `${ctx.scene.premise.summary}. ${protagonistRef} sought to ${protagonist.politicalObjective ?? "settle the matter"}, but ${ctx.scene.tensions[0].description}`,
    ),
    para(
      "scene-p-2",
      `${realizeCausation(ctx.rng, firstEvent, secondEvent)}; ${objectRef} carried ${objectItem.condition} and came ${objectItem.origin}`,
    ),
    para(
      "scene-p-3",
      `${realizeMotifTurn(ctx.rng, motif, objectItem)}. ${realizeTestimony(ctx.rng, witness, contradiction.description)}`,
    ),
    para(
      "scene-p-4",
      `${ctx.scene.customs[0].description} is the custom named on the page; its violation is ${ctx.scene.customs[0].violation}. The surviving witness does not explain this fully, but ${revelation.summary}`,
    ),
  ];
  if (ctx.scene.family === "hymn") {
    return [
      verse(
        "scene-verse-1",
        [
          `Praise for ${protagonist.shortName}, whose ${protagonist.publicVirtue ?? "name"} is tested by ${ctx.scene.premise.stakes}`,
          `Praise through ${motif.physical}, through ${ctx.scene.sensoryPalette.sounds[0]}, through ${objectItem.name}`,
          `Answer the matter of ${ctx.scene.emotionalArc.pressure}`,
        ],
        ctx.scene.lexicalBindings.refrain,
      ),
      commonBlocks[2],
      commonBlocks[3],
    ];
  }
  if (ctx.scene.family === "law" || ctx.scene.family === "calendar") {
    return [
      commonBlocks[0],
      {
        id: "scene-list-1",
        type: "list",
        ordered: true,
        items: [
          item("scene-i-1", ctx.scene.customs[0].description, "prescription"),
          item("scene-i-2", ctx.scene.customs[0].violation, "prohibition"),
          item("scene-i-3", ctx.scene.lexicalBindings.legalFormula ?? revelation.summary, "source"),
        ],
      },
      commonBlocks[2],
      commonBlocks[3],
    ];
  }
  if (ctx.scene.family === "chronicle") {
    return [
      commonBlocks[0],
      commonBlocks[1],
      para(
        "scene-p-3",
        `${protagonist.title ?? "The ruler"} was praised for ${protagonist.publicVirtue ?? "severity"} and blamed for ${protagonist.privateWeakness ?? "silence"}. Later witnesses made this hidden matter the hinge of the ${variantId} account: ${revelation.summary}`,
      ),
      commonBlocks[3],
    ];
  }
  return commonBlocks;
}

function commentaryAttribution(ctx: FamilyContext, index: number): string {
  const commentator =
    ctx.scene.participants[index + 1] ??
    ctx.scene.participants[0] ??
    sceneParticipant(ctx);
  const office = titleCase(commentator.role);
  return `${office} ${commentator.name} comments`;
}

function commentaryText(block: ManuscriptBlock): string {
  if (block.type === "paragraph") return block.text;
  if (block.type === "verse")
    return [block.lines.join("; "), block.refrain ? `Refrain: ${block.refrain}` : ""]
      .filter(Boolean)
      .join(". ");
  if (block.type === "list")
    return block.items.map((entry) => entry.text).join(" ");
  if (block.type === "quotation") return `${block.speaker} is cited: ${block.text}`;
  if (block.type === "rubric") return block.text;
  if (block.type === "genealogy")
    return block.people
      .map((person) => `${person.name}${person.title ? `, ${person.title}` : ""}`)
      .join("; ");
  if (block.type === "lacuna") return `The gap is described as ${block.reason}`;
  return "";
}

function commentaryBlocksFor(
  ctx: FamilyContext,
  variantId: string,
  limit: number,
): ManuscriptBlock[] {
  return sceneDevelopmentBlocks(ctx, variantId)
    .slice(0, limit)
    .map((block, index) => ({
      id: `commentary-${index + 1}`,
      type: "paragraph",
      layer: "commentary",
      text: sentence(
        `${commentaryAttribution(ctx, index)}: ${commentaryText(block)}`,
      ),
    }));
}

function shapePageLength(
  ctx: FamilyContext,
  variantId: string,
  blocks: readonly ManuscriptBlock[],
  annotations: readonly AnnotationEntry[],
): Pick<DocumentPlan, "blocks" | "annotations" | "lengthTier" | "commentaryBlocks"> {
  const lengthTier = pageLengthTier(ctx);
  if (lengthTier === "single") {
    const shaped = [singleSentenceBlock(blocks)];
    return {
      blocks: shaped,
      annotations: [],
      lengthTier,
      commentaryBlocks: 0,
    };
  }

  const baseBlocks =
    lengthTier === "brief" ? [...blocks] : groundLegacyParagraphs(ctx, blocks);
  const canon = canonicalBlocks(baseBlocks);
  const colophons = colophonBlocks(baseBlocks);

  if (lengthTier === "brief") {
    const shaped = [...canon.slice(0, ctx.rng.chance(0.55) ? 1 : 2), ...colophons];
    return {
      blocks: shaped,
      annotations: pruneAnnotations(annotations, shaped),
      lengthTier,
      commentaryBlocks: 0,
    };
  }

  const commentaryLimit =
    lengthTier === "moderate" ? 1 : lengthTier === "commented" ? 2 : 99;
  const comments = commentaryBlocksFor(ctx, variantId, commentaryLimit);
  const canonLimit =
    lengthTier === "moderate" ? Math.max(2, Math.ceil(canon.length * 0.6)) : canon.length;
  const shaped = [...canon.slice(0, canonLimit), ...comments, ...colophons];
  return {
    blocks: shaped,
    annotations: pruneAnnotations(annotations, shaped),
    lengthTier,
    commentaryBlocks: comments.length,
  };
}

function groundLegacyParagraphs(
  ctx: FamilyContext,
  blocks: readonly ManuscriptBlock[],
): ManuscriptBlock[] {
  return blocks.map((block, index) => {
    if (
      block.type !== "paragraph" ||
      block.id.startsWith("scene-") ||
      block.text.length > 180
    )
      return block;
    const groundingOptions = [
      `At ${ctx.scene.locations[0].name}, ${ctx.scene.motifs[0].scribalEcho} marks this line.`,
      `The ${ctx.scene.objects[0].baseNoun} keeps the local witness from becoming general.`,
      `${ctx.scene.institutions[0].name} preserves this reading under ${ctx.scene.sensoryPalette.weather}.`,
    ];
    const grounding = groundingOptions[index % groundingOptions.length];
    return { ...block, text: `${block.text} ${grounding}` };
  });
}

function choose<TState>(
  ctx: FamilyContext,
  variants: readonly Variant<TState>[],
): DocumentPlan {
  const variant = weightedPick(
    ctx.rng,
    variants.map((value) => ({ weight: value.weight, value })),
  );
  const state = variant.create(ctx);
  const blocks = variant.blocks(ctx, state);
  const annotations = variant.annotations?.(ctx, state) ?? [];
  const shaped = shapePageLength(ctx, variant.id, blocks, annotations);
  return {
    variant: variant.id,
    blocks: shaped.blocks,
    annotations: shaped.annotations,
    lengthTier: shaped.lengthTier,
    commentaryBlocks: shaped.commentaryBlocks,
  };
}

function disputeSentence(
  world: FolioWorld,
  mode: "count" | "source" | "stakes",
): string {
  const d = world.activeDispute;
  if (mode === "count")
    return `${d.partyA} keeps the reading that ${d.claimA}; ${d.partyB} keeps the reading that ${d.claimB}`;
  if (mode === "source")
    return `The mark named as ${d.evidence} is clear in one witness and scraped in another`;
  return `the disagreement matters because ${d.stakes}`;
}

function rolePair(ctx: FamilyContext): [string, string] {
  const first = pickParticipant(ctx.rng, ctx.scene, { canPerform: "testify" });
  const second = pickParticipant(ctx.rng, ctx.scene, {
    canPerform: "interpret",
    excludeIds: [first.id],
  });
  const a = first.role;
  const b = second.role;
  return a === b ? [a, "witness elder"] : [a, b];
}

function object(ctx: FamilyContext): string {
  return pickObject(ctx.rng, ctx.scene, {
    compatibleWith: "carry",
    anyTags: ["ritual", "legal", "domestic", "resource"],
  }).name;
}

function makeFamilyWriter<TState>(
  variants: readonly Variant<TState>[],
): Writer {
  return (meta, rng, world, scene) => choose({ meta, rng, world, scene }, variants);
}

interface ChronicleState {
  stages: readonly string[];
  issue: string;
}

const chronicleVariants: Variant<ChronicleState>[] = [
  {
    id: "siege chronology",
    weight: 12,
    create: (ctx) => ({
      stages: ["approach", "rationing", "breach", "settlement"],
      issue: ctx.scene.premise.ideologicalConflict,
    }),
    blocks: (ctx, state) => [
      rubric(
        "rubric-1",
        `${ctx.meta.folioNumber} siege of ${ctx.meta.place} under ${ctx.world.ruler.shortName}`,
        "source",
      ),
      para(
        "p-1",
        `In ${ctx.meta.date}, ${ctx.world.ruler.displayName} brought the campaign to ${ctx.meta.place}; the first dispute concerned ${state.issue}, not merely the wall`,
        true,
      ),
      para(
        "p-2",
        `During the ${state.stages[1]}, the army counted ${pluralize(sceneObject(ctx).baseNoun)} by loss rather than number. ${disputeSentence(ctx.world, "count")}`,
      ),
      anchor(
        para(
          "p-3",
          `After the ${state.stages[2]}, ${ctx.world.ruler.shortName} accepted a peace that left ${relicPhrase(ctx.world.relics[0], ctx.rng)} in the wrong hands and the frontier in the wrong song`,
        ),
        "ann-chronicle-1-anchor",
        "alternate-witness",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-chronicle-1",
        "p-3",
        "witness-note",
        "hand-later",
        "alternate-witness",
        `${ctx.world.manuscripts[1].displayName} places the breach after the settlement, which helps ${ctx.world.activeDispute.partyB}`,
      ),
    ],
  },
  {
    id: "compressed reign",
    weight: 10,
    create: (ctx) => ({
      stages: ["accession", "first decree", "dry year", "late reversal"],
      issue: sceneParticipant(ctx).politicalObjective ?? ctx.scene.premise.stakes,
    }),
    blocks: (ctx, state) => [
      rubric(
        "rubric-1",
        `${ctx.meta.folioNumber} years of ${ctx.world.ruler.shortName}`,
        "date",
      ),
      para(
        "p-1",
        `${ctx.world.ruler.displayName} began with ${state.issue} and ${sceneParticipant(ctx).ceremonialDetail ?? "a repaired oath"} at ${ctx.meta.place}`,
        true,
      ),
      para(
        "p-2",
        `In the ${state.stages[2]}, the court forgave one province and charged another for the same rainwater. ${disputeSentence(ctx.world, "stakes")}`,
      ),
      addition(
        para(
          "p-3",
          `The final decree returned ${relicPhrase(ctx.world.relics[1], ctx.rng)} to ${ctx.world.institutions[1].displayName}, but only after the campaign record was copied twice`,
        ),
        "chronicle-add-1",
        `The court copy adds that the ruler wept into ${ctx.scene.motifs[0].physical} before the witnesses entered`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: () => [
      acceptedAnnotation("chronicle-add-1-annotation", "p-3"),
    ],
  },
  {
    id: "relic procession and riot",
    weight: 10,
    create: (ctx) => ({
      stages: ["procession", "stumble", "riot", "inquest"],
      issue: ctx.scene.premise.stakes,
    }),
    blocks: (ctx, state) => [
      rubric(
        "rubric-1",
        `royal ${state.stages[0]} after ${ctx.world.ruler.shortName}'s victory`,
        "ritual-action",
      ),
      para(
        "p-1",
        `${ctx.world.narrator.displayName} says ${ctx.world.ruler.displayName} ordered ${relicPhrase(ctx.world.relics[0], ctx.rng)} carried beneath ${articleFor(ctx.scene.motifs[0].physical)} cloth while officers argued over ${state.issue}`,
        true,
      ),
      para(
        "p-2",
        `A standard fell, the rear companies turned, and the crowd took the sound for a ruling on the whole reign. ${disputeSentence(ctx.world, "source")}`,
      ),
      anchor(
        para(
          "p-3",
          `The inquest named the captains, not the carriers, because everyone remembered the royal refrain and no one agreed whose hands held the relic`,
        ),
        "ann-chronicle-1-anchor",
        "doubtful-reading",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-chronicle-1",
        "p-3",
        "correction",
        "hand-editor",
        "doubtful-reading",
        `A later examiner changes porters to tax clerks where ${ctx.world.activeDispute.evidence} is named`,
      ),
    ],
  },
  {
    id: "failed embassy",
    weight: 8,
    create: (ctx) => ({
      stages: ["departure", "delay", "wrong gift", "return"],
      issue: ctx.scene.premise.ideologicalConflict,
    }),
    blocks: (ctx, state) => [
      rubric(
        "rubric-1",
        `${ctx.meta.folioNumber} royal embassy for ${state.issue}`,
        "place",
      ),
      para(
        "p-1",
        `${ctx.world.ruler.displayName} sent envoys from ${ctx.meta.place} with ${object(ctx)}, expecting submission and finding a rival titulature`,
        true,
      ),
      para(
        "p-2",
        `At ${ctx.world.nearbyPlaces[0].displayName}, the gift was opened before the greeting. This made ${ctx.world.institutions[1].displayName} count it as tribute, while ${ctx.world.institutions[0].displayName} counted it as insult to the crown`,
      ),
      para(
        "p-3",
        `They returned with no answer except ${ctx.world.activeDispute.evidence}, which was enough for a border campaign and no peace`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "famine ledger narrative",
    weight: 8,
    create: (ctx) => ({
      stages: ["entry", "shortage", "substitution", "blame"],
      issue: sceneParticipant(ctx).politicalObjective ?? ctx.world.activeDispute.kind,
    }),
    blocks: (ctx, state) => [
      rubric("rubric-1", `${state.issue} in the dry register`, "date"),
      {
        id: "list-1",
        type: "list",
        ordered: true,
        items: [
          item(
            "i-1",
            `First month: ${pluralize(sceneObject(ctx).baseNoun)} counted for the royal storehouses`,
            "date",
          ),
          item(
            "i-2",
            `Second month: ${ctx.scene.motifs[0].physical} mixed with military accounts and called mercy`,
            "source",
          ),
          item(
            "i-3",
            `Third month: ${ctx.world.activeDispute.claimA}, though the tally says otherwise`,
            "alternate-witness",
          ),
        ],
      },
      anchor(
        para(
          "p-1",
          `Only after the entries fail does the chronicle name ${ctx.world.ruler.displayName}; by then the people have already named the empty bins`,
        ),
        "ann-chronicle-1-anchor",
        "dissent",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-chronicle-1",
        "p-1",
        "dissent",
        "hand-dissent",
        "dissent",
        `${ctx.world.institutions[2].displayName} says the ruler's name was omitted from mercy, not fear`,
      ),
    ],
  },
  {
    id: "contradictory regional histories",
    weight: 8,
    create: (ctx) => ({
      stages: ["eastern copy", "western copy", "archive compromise"],
      issue: ctx.world.activeDispute.kind,
    }),
    blocks: (ctx, state) => [
      rubric("rubric-1", `${state.issue} in two copies`, "variant-copy"),
      para(
        "p-1",
        `The eastern copy begins with ${ctx.world.ruler.displayName} receiving rule; the western copy begins with ${ctx.world.ruler.shortName} losing the road and a witness closing the gate`,
        true,
      ),
      quote(
        "quote-1",
        ctx.world.manuscripts[0].displayName,
        `${ctx.world.activeDispute.claimA}, and therefore the feast was clean`,
      ),
      quote(
        "quote-2",
        ctx.world.manuscripts[1].displayName,
        `${ctx.world.activeDispute.claimB}, and therefore the feast was bought`,
      ),
      para(
        "p-2",
        `The archive compromise preserves both beginnings, which is why the page has two first lines and one cramped ending`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
];

interface SayingState {
  chain: readonly PersonEntity[];
  saying: string;
}

function chainText(
  chain: readonly PersonEntity[],
  link = "received from",
): string {
  return chain.map((p) => p.displayName).join(` ${link} `);
}

const sayingVariants: Variant<SayingState>[] = [
  {
    id: "chain before saying",
    weight: 10,
    create: (ctx) => ({
      chain: [
        ctx.world.scribes[0],
        ctx.world.narrator,
        ctx.world.scribes[1],
        ctx.world.ruler,
      ].slice(0, ctx.rng.int(3, 4)),
      saying: `Do not weigh ${relicPhrase(ctx.world.relics[0], ctx.rng)} before the hand that lowered it has washed`,
    }),
    blocks: (ctx, s) => [
      rubric("rubric-1", `chain beside ${ctx.meta.place}`, "person"),
      para(
        "p-1",
        `${chainText(s.chain)}; the last witness remembered ${ctx.world.motifPalette[0]} better than the king`,
        true,
      ),
      quote("quote-1", s.chain[1].displayName, s.saying),
      anchor(
        para(
          "p-2",
          `The saying governs ${ritualTerm(ctx.rng, ctx.world)} in ${ctx.world.primaryPlace.adjective} copies, but witness fees in ${ctx.world.manuscripts[1].displayName}`,
        ),
        "ann-saying-1-anchor",
        "alternate-witness",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-saying-1",
        "p-2",
        "witness-note",
        "hand-editor",
        "alternate-witness",
        `${ctx.world.activeDispute.partyB} prefers the fee reading because ${ctx.world.activeDispute.stakes}`,
      ),
    ],
  },
  {
    id: "saying before chain",
    weight: 8,
    create: (ctx) => ({
      chain: [ctx.world.narrator, ctx.world.scribes[2], ctx.world.scribes[0]],
      saying: `A gate that opens for debt will close for witness`,
    }),
    blocks: (ctx, s) => [
      quote("quote-1", ctx.world.narrator.displayName, s.saying),
      para(
        "p-1",
        `Only afterward does the leaf name its carriers: ${chainText(s.chain, "from")}`,
        true,
      ),
      anchor(
        para(
          "p-2",
          `The reversed order makes the saying seem older than its chain; this is useful to ${ctx.world.institutions[0].displayName} and offensive to ${ctx.world.institutions[1].displayName}`,
        ),
        "ann-saying-1-anchor",
        "doubtful-reading",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-saying-1",
        "p-2",
        "correction",
        "hand-later",
        "doubtful-reading",
        `The original first name may be hidden under ${ctx.world.activeDispute.evidence}`,
      ),
    ],
  },
  {
    id: "rival chains",
    weight: 10,
    create: (ctx) => ({
      chain: [ctx.world.scribes[0], ctx.world.narrator],
      saying: `Count the bowl, then count the mouth that asked for it`,
    }),
    blocks: (ctx, s) => [
      rubric("rubric-1", `two chains for one saying`, "variant-copy"),
      para(
        "p-1",
        `${chainText(s.chain)} in the court copy. ${chainText([ctx.world.scribes[2], ctx.world.ruler], "contradicts")} in the kitchen copy`,
        true,
      ),
      quote("quote-1", ctx.world.narrator.displayName, s.saying),
      para(
        "p-2",
        `One chain makes the saying a rule for hospitality; the other makes it a tax warning. ${disputeSentence(ctx.world, "stakes")}`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "household phrase elevated",
    weight: 8,
    create: (ctx) => ({
      chain: [ctx.world.scribes[1], ctx.world.scribes[3]],
      saying: `The pot that waits for rain teaches the lamp to be patient`,
    }),
    blocks: (ctx, s) => [
      para(
        "p-1",
        `The phrase began beside a kitchen hearth at ${ctx.meta.place}, where ${ctx.world.scribes[1].displayName} was trying to save oil`,
        true,
      ),
      quote("quote-1", ctx.world.scribes[1].displayName, s.saying),
      anchor(
        para(
          "p-2",
          `${ctx.world.institutions[0].displayName} later made it doctrine by replacing pot with covenant and rain with ${ritualTerm(ctx.rng, ctx.world)}`,
        ),
        "ann-saying-1-anchor",
        "correction",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: () => [
      foot(
        "ann-saying-1",
        "p-2",
        "correction",
        "hand-dissent",
        "correction",
        `The kitchen copy still says pot, and has grease along the word`,
      ),
    ],
  },
  {
    id: "lost final clause",
    weight: 7,
    create: (ctx) => ({
      chain: [ctx.world.narrator, ctx.world.scribes[0], ctx.world.scribes[2]],
      saying: `When the seal is warm, do not ask who held it`,
    }),
    blocks: (ctx, s) => [
      rubric("rubric-1", `saying with broken ending`, "lacuna"),
      para(
        "p-1",
        `${chainText(s.chain)}; each repeats the same opening and none preserves the end`,
        true,
      ),
      quote("quote-1", ctx.world.narrator.displayName, s.saying),
      {
        id: "lacuna-1",
        type: "lacuna",
        sigilRole: "lacuna",
        estimatedLines: ctx.rng.int(1, 3),
        reason: "final clause abraded where the legal application begins",
      },
      para(
        "p-2",
        `The surviving words are enough for ${ctx.world.institutions[1].displayName} to accuse ${ctx.world.institutions[0].displayName} of convenient silence`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "answer in an anecdote",
    weight: 8,
    create: (ctx) => ({
      chain: [ctx.world.scribes[3], ctx.world.narrator],
      saying: `If the child names the stain, let the elder name the debt`,
    }),
    blocks: (ctx, s) => [
      para(
        "p-1",
        `${ctx.world.narrator.displayName} was asked why ${ctx.world.activeDispute.evidence} mattered when the court had already sealed the charge`,
        true,
      ),
      quote("quote-1", ctx.world.narrator.displayName, s.saying),
      para(
        "p-2",
        `The answer traveled through ${chainText(s.chain)} and arrived as a rule for disputes over ${ctx.world.motifPalette[1]}`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
];

interface PoemState {
  refrain: string;
  image: string;
}

function poeticState(ctx: FamilyContext): PoemState {
  return {
    refrain: ctx.rng.pick([
      `Return the ${ctx.world.motifPalette[0]} to ${ctx.meta.place}`,
      `Lower the lamp and raise the ${ritualTerm(ctx.rng, ctx.world)}`,
      `Let the gate answer in ${ctx.world.motifPalette[1]}`,
      `Count us again when the oil is clear`,
    ]),
    image: ctx.rng.pick([
      "untrimmed lamp",
      "empty bowl",
      "salt road",
      "blue thread",
      "cracked step",
    ]),
  };
}

const hymnVariants: Variant<PoemState>[] = [
  {
    id: "antiphonal exchange",
    weight: 9,
    create: poeticState,
    blocks: (ctx, s) => [
      rubric("rubric-1", `two choirs at ${ctx.meta.place}`, "feast"),
      verse(
        "verse-1",
        [
          `First choir: ${s.refrain}`,
          `Second choir: who carried ${relicPhrase(ctx.world.relics[0], ctx.rng)} through the ${ctx.rng.pick(architectural)}`,
          `First choir: the witness carried smoke; the child carried the name`,
        ],
        s.refrain,
      ),
      anchor(
        verse("verse-2", [
          `Second choir: ${s.image} has changed its side`,
          `All: ${stripTerminal(s.refrain).replace("Return", "Remember")}`,
          `Lower choir: no copy agrees where the hand was washed`,
        ]),
        "ann-hymn-1-anchor",
        "correction",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-hymn-1",
        "verse-2",
        "correction",
        "hand-later",
        "correction",
        `The lower choir changed the refrain after ${ctx.world.activeDispute.evidence} became disputed`,
      ),
    ],
  },
  {
    id: "processional sequence",
    weight: 8,
    create: poeticState,
    blocks: (ctx, s) => [
      rubric(
        "rubric-1",
        `procession hymn for ${ctx.world.institutions[0].displayName}`,
        "ritual-action",
      ),
      verse("verse-1", [
        `At the gate, ${s.refrain}`,
        `At the stair, lift ${object(ctx)}`,
        `At the kitchen, leave one bowl uncounted`,
      ]),
      verse(
        "verse-2",
        [
          `At the archive, sing the name softly`,
          `At the cistern, answer with ${ctx.world.motifPalette[0]}`,
          `At the road, let the last singer fall silent`,
        ],
        s.refrain,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "litany with response",
    weight: 8,
    create: poeticState,
    blocks: (ctx, s) => [
      rubric(
        "rubric-1",
        `litany of ${ctx.world.primaryPlace.demonym}`,
        "feast",
      ),
      verse("verse-1", [
        `For the broken seal: ${s.refrain}`,
        `For the unpaid oil: ${s.refrain}`,
        `For the witness who remembers onions and not the ruler: ${s.refrain}`,
      ]),
      para(
        "p-1",
        `The response shortens whenever ${ctx.world.activeDispute.stakes}, as if the singers were saving breath for an argument`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "work song adapted",
    weight: 7,
    create: poeticState,
    blocks: (ctx, s) => [
      rubric("rubric-1", `wool-room hymn`, "source"),
      verse(
        "verse-1",
        [
          `Pull the thread, do not break the oath`,
          `Turn the bowl, do not spill the name`,
          `Beat the cloth until the dust confesses`,
        ],
        s.refrain,
      ),
      anchor(
        para(
          "p-1",
          `${ctx.world.institutions[2].displayName} objects that the song began in labor and not in liturgy; the objection did not keep it from being sung`,
        ),
        "ann-hymn-1-anchor",
        "dissent",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-hymn-1",
        "p-1",
        "dissent",
        "hand-dissent",
        "dissent",
        `The dissenting hand leaves a spindle mark beside ${ctx.world.motifPalette[1]}`,
      ),
    ],
  },
  {
    id: "funeral refrain mutation",
    weight: 7,
    create: poeticState,
    blocks: (ctx, s) => [
      rubric("rubric-1", `funeral hymn for a disputed name`, "colophon"),
      verse("verse-1", [
        `We carried ${ctx.world.narrator.shortName} by the road`,
        `We carried the debt by another road`,
        s.refrain,
      ]),
      verse("verse-2", [
        `We returned with ${ctx.world.activeDispute.evidence}`,
        `We returned without the name`,
        stripTerminal(s.refrain).replace("Return", "Do not return"),
      ]),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "fragmentary acrostic",
    weight: 6,
    create: poeticState,
    blocks: (ctx, s) => [
      rubric("rubric-1", `broken acrostic`, "lacuna"),
      verse("verse-1", [
        `A. ${s.refrain}`,
        `B. Bring ${object(ctx)} to the stair`,
        `C. Count the witnesses before the bowls`,
      ]),
      {
        id: "lacuna-1",
        type: "lacuna",
        sigilRole: "lacuna",
        estimatedLines: ctx.rng.int(2, 5),
        reason: "middle letters scraped by a damp thumb",
      },
      verse("verse-2", [
        `T. The last line returns crooked`,
        `U. Under it a second hand writes no`,
      ]),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
];

const lamentVariants: Variant<PoemState>[] = [
  {
    id: "catalogue of absence",
    weight: 10,
    create: poeticState,
    blocks: (ctx, s) => [
      verse("verse-1", [
        `O ${ctx.meta.place}, your ${ctx.rng.pick(architectural)} keeps no shadow`,
        `The ${s.image} has no wick`,
        `The ledger has a hand but no name`,
      ]),
      verse("verse-2", [
        `I asked for ${relicPhrase(ctx.world.relics[0], ctx.rng)}`,
        `They brought ${object(ctx)}`,
        `I asked who omitted the child; the dust answered first`,
      ]),
      anchor(
        para(
          "p-1",
          `${disputeSentence(ctx.world, "count")}. By evening the singers named one household object instead of the ruler, and the object sounded more faithful`,
        ),
        "ann-lament-1-anchor",
        "dissent",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-lament-1",
        "p-1",
        "dissent",
        "hand-dissent",
        "dissent",
        `A border reader transfers the lament to ${ctx.world.nearbyPlaces[0].displayName}, where the same object appears in tax records`,
      ),
    ],
  },
  {
    id: "repeated unanswered question",
    weight: 8,
    create: poeticState,
    blocks: (ctx, s) => [
      verse("verse-1", [
        question(`Who shut the ${ctx.rng.pick(architectural)}`),
        question(`Who sold the ${s.image}`),
        question(`Who taught the witness to forget`),
      ]),
      para(
        "p-1",
        `No answer is copied, only ${ctx.world.activeDispute.evidence} and a margin darkened by thumb oil`,
        true,
      ),
      {
        id: "lacuna-1",
        type: "lacuna",
        sigilRole: "lacuna",
        estimatedLines: ctx.rng.int(1, 4),
        reason: "answer lost after the third question",
      },
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "public grief to private object",
    weight: 8,
    create: poeticState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `The city cried for ${ctx.world.ruler.displayName}; the kitchen cried for a missing ${ctx.world.relics[0].object}`,
        true,
      ),
      verse("verse-1", [
        `The standards bent`,
        `The porphyry step cracked`,
        `A small ${s.image} kept the shape of one hand`,
      ]),
      para(
        "p-2",
        `The lament ends with that hand, not with the ruler, and the copyists do not correct it`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "anger to self-implication",
    weight: 7,
    create: poeticState,
    blocks: (ctx) => [
      verse("verse-1", [
        `Let ${ctx.world.institutions[0].displayName} answer for the gate`,
        `Let ${ctx.world.institutions[1].displayName} answer for the rain`,
        `Let the ruler answer for the counted dead`,
      ]),
      anchor(
        para(
          "p-1",
          `Then the singer names ${ctx.world.motifPalette[0]} on their own sleeve and stops accusing others`,
        ),
        "ann-lament-1-anchor",
        "doubtful-reading",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-lament-1",
        "p-1",
        "witness-note",
        "hand-later",
        "doubtful-reading",
        `The sleeve detail is absent from ${ctx.world.manuscripts[2].displayName}`,
      ),
    ],
  },
  {
    id: "lost manuscript lament",
    weight: 7,
    create: poeticState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `${ctx.world.manuscripts[0].displayName} was not burned in war; it was lent across the salt road and came back as a cover without leaves`,
        true,
      ),
      verse(
        "verse-1",
        [
          `Where is the first line`,
          `Where is the red initial`,
          `Where is the correction that spared ${ctx.world.narrator.shortName}`,
        ],
        s.refrain,
      ),
      para(
        "p-2",
        `Only the binding remembers ${ctx.world.motifPalette[1]}, and the binding refuses to testify`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "denial to material proof",
    weight: 7,
    create: poeticState,
    blocks: (ctx, s) => [
      para("p-1", `They said no drought came to ${ctx.meta.place}`, true),
      verse("verse-1", [
        `Then why is the cistern floor warm`,
        `Why does ${s.image} taste of salt`,
        `Why did the singers trade names for water`,
      ]),
      para(
        "p-2",
        `${ctx.world.activeDispute.evidence} is copied here not as proof but as a thing nobody could bear to throw away`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
];

interface SimpleState {
  motif: string;
  object: string;
  actors: [string, string];
}

function simpleState(ctx: FamilyContext): SimpleState {
  return {
    motif: ctx.rng.pick(ctx.world.motifPalette),
    object: object(ctx),
    actors: rolePair(ctx),
  };
}

function makeSimpleVariants(family: DocumentFamily): Variant<SimpleState>[] {
  const common = (
    id: string,
    weight: number,
    blocks: Variant<SimpleState>["blocks"],
    annotations?: Variant<SimpleState>["annotations"],
  ): Variant<SimpleState> => ({
    id,
    weight,
    create: simpleState,
    blocks,
    annotations,
  });
  if (family === "myth")
    return [
      common(
        "creation by division",
        9,
        (ctx, s) => [
          para(
            "p-1",
            `Before ${ctx.meta.place} had a name, the first vessel was split into road, law, and hunger`,
            true,
          ),
          para(
            "p-2",
            `The road kept ${s.motif}, the law kept ${ctx.world.activeDispute.evidence}, and hunger kept the right to interrupt every feast`,
          ),
          addition(
            para(
              "p-3",
              `This is why ${ctx.world.institutions[0].displayName} opens the kitchen door before the archive door`,
            ),
            "myth-add-1",
            `The ${ctx.world.nearbyPlaces[0].adjective} ending says the vessel was not split but bitten`,
          ),
          colophon(ctx.meta, ctx.rng, ctx.world),
        ],
        () => [acceptedAnnotation("myth-add-1-annotation", "p-3")],
      ),
      common("creation by theft", 8, (ctx) => [
        para(
          "p-1",
          `${titleCase(ritualTerm(ctx.rng, ctx.world))}-Below stole the first measure from a sleeping gate`,
          true,
        ),
        quote("quote-1", "the gate", `Return my hinge and keep the number`),
        para(
          "p-2",
          `The thief returned the hinge but kept the number, so all taxes after that were slightly crooked`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common(
        "divine quarrel",
        8,
        (ctx, s) => [
          para(
            "p-1",
            `Two powers argued over whether ${s.object} was food, witness, or weather`,
            true,
          ),
          para(
            "p-2",
            `Their quarrel made ${ctx.world.primaryPlace.displayName}; one half became the ${ctx.rng.pick(architectural)}, the other half became the rule against counting after sunset`,
          ),
          anchor(
            para(
              "p-3",
              `The losing power is still invoked when ${ctx.world.activeDispute.stakes}`,
            ),
            "ann-myth-1-anchor",
            "dissent",
          ),
          colophon(ctx.meta, ctx.rng, ctx.world),
        ],
        (ctx) => [
          foot(
            "ann-myth-1",
            "p-3",
            "dissent",
            "hand-dissent",
            "dissent",
            `${ctx.world.institutions[1].displayName} reverses the winner and loser`,
          ),
        ],
      ),
      common("descent and return", 7, (ctx, s) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} descended beneath ${ctx.meta.place} looking for the lost syllable of ${ritualTerm(ctx.rng, ctx.world)}`,
          true,
        ),
        para(
          "p-2",
          `Below, every stair asked for a different price: ${listJoin([s.motif, ctx.world.relics[0].object, "one true witness"])}`,
        ),
        para(
          "p-3",
          `The return explains why funeral singers step backward at the third line`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common("origin of law", 8, (ctx, s) => [
        para(
          "p-1",
          `Law began when a child hid ${s.object} in a shrine and every adult claimed to have permitted it`,
          true,
        ),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item("i-1", `The first rule protected the child`, "prescription"),
            item("i-2", `The second protected the shrine`, "prescription"),
            item(
              "i-3",
              `The third protected the adults from remembering the first`,
              "doubtful-reading",
            ),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common("imperfect restoration", 7, (ctx) => [
        para(
          "p-1",
          `After fire took the old city, the makers restored everything except its shadow`,
          true,
        ),
        para(
          "p-2",
          `They made new gates, new ledgers, and new oaths, but the missing shadow caused ${ctx.world.activeDispute.kind}`,
        ),
        para(
          "p-3",
          `Therefore the restored city is entered as old in court copies and new in kitchen copies`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
    ];
  if (family === "prophecy")
    return [
      common("sequence of signs", 9, (ctx, s) => [
        rubric("rubric-1", `signs over ${ctx.meta.place}`, "omen"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `A ${ctx.rng.pick(animalBases)} crosses the court backward`,
              "omen",
            ),
            item(
              "i-2",
              `${ctx.world.activeDispute.evidence} is named twice by one witness`,
              "alternate-witness",
            ),
            item(
              "i-3",
              `${s.object} is washed and returned dry`,
              "doubtful-reading",
            ),
          ],
        },
        para(
          "p-1",
          `The interpreters agree on the signs and disagree on which one has already happened`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common(
        "conditional oracle",
        8,
        (ctx, s) => [
          para(
            "p-1",
            `If ${ctx.world.activeDispute.claimA}, set ${s.object} beneath the west lamp`,
            true,
          ),
          para(
            "p-2",
            `If ${ctx.world.activeDispute.claimB}, leave the lamp untrimmed and count only children as witnesses`,
          ),
          anchor(
            para(
              "p-3",
              `The oracle fails only when both conditions are treated as true, which is how the court preserved it`,
            ),
            "ann-prophecy-1-anchor",
            "dissent",
          ),
          colophon(ctx.meta, ctx.rng, ctx.world),
        ],
        () => [
          foot(
            "ann-prophecy-1",
            "p-3",
            "dissent",
            "hand-dissent",
            "dissent",
            `The dissenting hand calls this preservation clever fraud`,
          ),
        ],
      ),
      common("symbolic vision", 8, (ctx, s) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} saw ${ctx.meta.place} folded into ${articleFor(s.motif)} sleeve`,
          true,
        ),
        para(
          "p-2",
          `From the fold came ${listJoin([ctx.rng.pick(animalBases), ctx.world.relics[0].object, ctx.world.activeDispute.evidence])}, each speaking with the voice of a different tax clerk`,
        ),
        para(
          "p-3",
          `The vision was applied to succession only after the named ruler died badly`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common("failed prophecy", 7, (ctx, s) => [
        para(
          "p-1",
          `The oracle said the rain would come when ${s.object} was lifted`,
          true,
        ),
        para(
          "p-2",
          `The object was lifted, the rain did not come, and ${ctx.world.institutions[0].displayName} began teaching that rain meant judgment`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common("self-defeating oracle", 6, (ctx) => [
        quote(
          "quote-1",
          ctx.world.narrator.displayName,
          `Hide the count and the count will be preserved`,
        ),
        para(
          "p-1",
          `They hid it so well that no copy agrees whether ${ctx.world.activeDispute.claimA}`,
          true,
        ),
        para(
          "p-2",
          `The prophecy caused the very uncertainty now used to defend it`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common("retrospective fulfillment", 7, (ctx, s) => [
        para(
          "p-1",
          `Only after ${ctx.world.activeDispute.evidence} was found did readers notice the old line about ${s.motif}`,
          true,
        ),
        quote(
          "quote-1",
          ctx.world.manuscripts[0].displayName,
          `The small mark will accuse the large house`,
        ),
        para(
          "p-2",
          `A later reader adds arrows in the margin, as if prophecy needed help pointing`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
    ];
  if (family === "law")
    return [
      common("conditional statute", 9, (ctx, s) => [
        rubric("rubric-1", `statute of ${ctx.meta.place}`, "prescription"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `If a witness breaks ${s.object}, the witness replaces the object and not the shadow`,
              "prescription",
            ),
            item(
              "i-2",
              `Unless the break occurred during ${ritualTerm(ctx.rng, ctx.world)}, no household may collect double oil`,
              "prohibition",
            ),
            item(
              "i-3",
              `Only when ${ctx.world.activeDispute.evidence} is present may the court delay the oath`,
              "source",
            ),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common(
        "precedent narrative",
        8,
        (ctx, s) => [
          para(
            "p-1",
            `${ctx.world.narrator.displayName} once measured a boundary with ${s.object} and found the cord too short`,
            true,
          ),
          para(
            "p-2",
            `The judges ruled that a short cord may accuse its owner but not its neighbor`,
          ),
          anchor(
            para(
              "p-3",
              `This ruling now governs ${ctx.world.activeDispute.kind}, though the original field no longer exists`,
            ),
            "ann-law-1-anchor",
            "variant-copy",
          ),
          colophon(ctx.meta, ctx.rng, ctx.world),
        ],
        (ctx) => [
          foot(
            "ann-law-1",
            "p-3",
            "variant",
            "hand-editor",
            "variant-copy",
            `${ctx.world.institutions[2].displayName} applies the precedent only to dry fields`,
          ),
        ],
      ),
      common("compensation schedule", 8, (ctx) => [
        rubric("rubric-1", `payments for broken holy things`, "source"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `For a cracked lamp: ${ctx.rng.int(2, 6)} bowls`,
              "prescription",
            ),
            item(
              "i-2",
              `For a stained seal: ${ctx.rng.int(3, 9)} days of silence`,
              "prescription",
            ),
            item(
              "i-3",
              `For a missing name: one witness from each hostile house`,
              "person",
            ),
          ],
        },
        para(
          "p-1",
          `The schedule becomes impossible when the damaged thing is also the witness`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common("inheritance case", 7, (ctx, s) => [
        para(
          "p-1",
          `When a child inherits ${s.object} and an elder inherits its debt, both must appear before the gate`,
          true,
        ),
        quote(
          "quote-1",
          "ruling",
          `The hand that feeds may receive, but the hand that seals must answer`,
        ),
        para(
          "p-2",
          `${ctx.world.activeDispute.partyA} treats this as kinship law; ${ctx.world.activeDispute.partyB} treats it as tax law`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
      common(
        "regional exception",
        7,
        (ctx, s) => [
          rubric(
            "rubric-1",
            `exception in ${ctx.world.primaryPlace.adjective} copies`,
            "variant-copy",
          ),
          para(
            "p-1",
            `All copies forbid counting after dusk except the ${ctx.world.primaryPlace.adjective} copy, which permits it when ${s.motif} is scarce`,
            true,
          ),
          anchor(
            para(
              "p-2",
              `The exception consumes the rule in drought years and is ignored in court years`,
            ),
            "ann-law-1-anchor",
            "dissent",
          ),
          colophon(ctx.meta, ctx.rng, ctx.world),
        ],
        () => [
          foot(
            "ann-law-1",
            "p-2",
            "dissent",
            "hand-dissent",
            "dissent",
            `The dissenting hand asks why drought knows more law than judges`,
          ),
        ],
      ),
      common("conflicting recension", 7, (ctx) => [
        quote(
          "quote-1",
          ctx.world.manuscripts[0].displayName,
          `Whoever hides the seal shall pay before noon`,
        ),
        quote(
          "quote-2",
          ctx.world.manuscripts[1].displayName,
          `Whoever hides the seal shall be paid before noon`,
        ),
        para(
          "p-1",
          `One small word changes thief into creditor, and no copyist admits responsibility`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ]),
    ];
  return [];
}

interface ParableState {
  roles: [string, string, string];
  object: string;
  pressure: string;
  turn: string;
}

function parableState(ctx: FamilyContext): ParableState {
  const [a, b] = rolePair(ctx);
  return {
    roles: [
      a,
      b,
      ctx.rng.pick(["child", "elder", "prisoner", "widow", "porter"]),
    ],
    object: object(ctx),
    pressure: ctx.rng.pick([
      "debt",
      "hospitality",
      "witness",
      "inheritance",
      "ritual timing",
      "measure",
    ]),
    turn: ctx.rng.pick([
      "rain",
      "market bell",
      "opened gate",
      "lost seal",
      "second traveler",
    ]),
  };
}

const parableVariants: Variant<ParableState>[] = [
  {
    id: "repeated action with divergent results",
    weight: 10,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A ${s.roles[0]} washed ${s.object} before the guest arrived; a ${s.roles[1]} washed the same kind of thing after the guest had left; a ${s.roles[2]} refused to wash anything until the witness came`,
        true,
      ),
      para(
        "p-2",
        `The first was praised for readiness, the second for mercy, and the third for remembering that ${s.pressure} needs a face as well as water`,
      ),
      anchor(
        para(
          "p-3",
          `When ${s.turn} came, only the refusal could be used as testimony. No one could decide whether this made the ${s.roles[2]} obedient or impossible`,
        ),
        "ann-parable-1-anchor",
        "dissent",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx, s) => [
      foot(
        "ann-parable-1",
        "p-3",
        "dissent",
        "hand-dissent",
        "dissent",
        `A later hand says the ${s.roles[2]} was not wise, only hungry enough to wait`,
      ),
    ],
  },
  {
    id: "delayed reversal",
    weight: 10,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A ${s.roles[0]} stored ${s.object} on the highest shelf, and a ${s.roles[1]} left a poorer thing near the door`,
        true,
      ),
      para(
        "p-2",
        `For three days the shelf looked prudent and the doorway looked foolish`,
      ),
      para(
        "p-3",
        `On the fourth day ${s.turn} came. The high shelf could not be reached in time, but the poor thing at the door saved the witnesses from swearing in darkness`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "nested parable",
    weight: 9,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A judge asked why ${s.pressure} should trouble the poor when the rich owned the ledgers`,
        true,
      ),
      quote(
        "quote-1",
        ctx.world.narrator.displayName,
        `A ${s.roles[0]} lent ${s.object} to a ${s.roles[1]}, who lent its shadow to a ${s.roles[2]}`,
      ),
      para(
        "p-2",
        `The judge laughed until the witness asked which borrower had returned anything at all`,
      ),
      anchor(
        para(
          "p-3",
          `Some say the judge understood. Others preserve the laugh and omit the understanding`,
        ),
        "ann-parable-1-anchor",
        "doubtful-reading",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-parable-1",
        "p-3",
        "witness-note",
        "hand-later",
        "doubtful-reading",
        `The omitted understanding is claimed by ${ctx.world.institutions[0].displayName}`,
      ),
    ],
  },
  {
    id: "unresolved practical dilemma",
    weight: 9,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `Two travelers reached ${ctx.meta.place} with one dry cloak between them`,
        true,
      ),
      para(
        "p-2",
        `If they covered ${s.object}, the sick witness would shiver; if they covered the witness, the only proof would blur`,
      ),
      para(
        "p-3",
        `They stood until dawn. The cloak was still dry, the witness was still cold, and the proof was still unread`,
      ),
      anchor(
        para(
          "p-4",
          `The teachers divide here, which may be the point and may be the damage`,
        ),
        "ann-parable-1-anchor",
        "variant-copy",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx) => [
      foot(
        "ann-parable-1",
        "p-4",
        "variant",
        "hand-editor",
        "variant-copy",
        `${ctx.world.manuscripts[1].displayName} supplies a ruling, but the ink differs`,
      ),
    ],
  },
  {
    id: "accumulation through hands",
    weight: 8,
    create: parableState,
    blocks: (ctx, s) => [
      para("p-1", `A message began as ${s.object}`, true),
      para(
        "p-2",
        `The ${s.roles[0]} wrapped it in ${ctx.world.motifPalette[0]}; the ${s.roles[1]} tied it with a debt cord; the ${s.roles[2]} added a crumb so it would not travel hungry`,
      ),
      para(
        "p-3",
        `When the message arrived, everyone claimed the useful part and denied the crumb. Therefore the messenger charged them all`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "misrecognition",
    weight: 8,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A ${s.roles[0]} mistook a messenger for a debtor because both carried ${ctx.world.motifPalette[1]} under the sleeve`,
        true,
      ),
      para(
        "p-2",
        `The messenger was fined, the debtor escaped, and the message was read aloud as a confession`,
      ),
      para(
        "p-3",
        `Only when ${s.turn} came did they see the seal faced inward. By then the wrong punishment had become precedent`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "failed imitation",
    weight: 8,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A ${s.roles[1]} saw a saint give away ${s.object} and gave away a neighbor's copy of it`,
        true,
      ),
      para(
        "p-2",
        `The gesture looked the same from the doorway. It did not look the same from the neighbor's empty shelf`,
      ),
      anchor(
        para(
          "p-3",
          `The saying attached to this parable is short: copy the mercy, not the theft`,
        ),
        "ann-parable-1-anchor",
        "correction",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: () => [
      foot(
        "ann-parable-1",
        "p-3",
        "correction",
        "hand-later",
        "correction",
        `One copy has measure instead of mercy, which makes a narrower but tidier lesson`,
      ),
    ],
  },
  {
    id: "bargain with changing terms",
    weight: 8,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A ${s.roles[0]} promised one bowl for every true word and a ${s.roles[1]} answered with silence`,
        true,
      ),
      para(
        "p-2",
        `At noon the silence was counted false; at dusk it was counted mercy; after ${s.turn} it was counted the only accurate testimony`,
      ),
      para("p-3", `The bargain was paid in bowls, then returned in questions`),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "journey of altered question",
    weight: 7,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A traveler left ${ctx.world.nearbyPlaces[0].displayName} asking who owned ${s.object}`,
        true,
      ),
      para(
        "p-2",
        `At the ford the question became who carried it; at the hostel it became who had touched it; at ${ctx.meta.place} it became who needed it returned`,
      ),
      para(
        "p-3",
        `The traveler arrived with no answer, but the question had become honest enough to feed a stranger`,
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
  },
  {
    id: "damaged anti-parable",
    weight: 6,
    create: parableState,
    blocks: (ctx, s) => [
      para(
        "p-1",
        `A ${s.roles[0]} did everything correctly and was fined`,
        true,
      ),
      {
        id: "lacuna-1",
        type: "lacuna",
        sigilRole: "lacuna",
        estimatedLines: ctx.rng.int(2, 5),
        reason: "expected explanation missing after the fine",
      },
      anchor(
        para(
          "p-2",
          `A later hand supplies a moral about ${s.pressure}, but the body of the story refuses to help it`,
        ),
        "ann-parable-1-anchor",
        "dissent",
      ),
      colophon(ctx.meta, ctx.rng, ctx.world),
    ],
    annotations: (ctx, s) => [
      foot(
        "ann-parable-1",
        "p-2",
        "dissent",
        "hand-dissent",
        "dissent",
        `The supplied moral names the ${s.roles[1]}, who never appears in the surviving body`,
      ),
    ],
  },
];

function hagiographyVariants(): Variant<SimpleState>[] {
  return [
    {
      id: "ordinary service elevated",
      weight: 9,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} entered ${ctx.meta.place} carrying ${s.object} and no sign except persistence`,
          true,
        ),
        para(
          "p-2",
          `The kitchens remember three repairs, two insults, and one healed wrist; only later copies call these miracles`,
        ),
        anchor(
          para(
            "p-3",
            `After death, ${ctx.world.institutions[0].displayName} claimed the repairs as doctrine and the insults as prophecy`,
          ),
          "ann-hagio-1-anchor",
          "alternate-witness",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: (ctx) => [
        foot(
          "ann-hagio-1",
          "p-3",
          "witness-note",
          "hand-later",
          "alternate-witness",
          `${ctx.world.manuscripts[2].displayName} denies the prophecy but keeps the wrist`,
        ),
      ],
    },
    {
      id: "failed expectations",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `A childhood omen promised a ruler; ${ctx.world.narrator.shortName} became a poor keeper of ${pluralize(ctx.world.relics[0].object)}`,
          true,
        ),
        para(
          "p-2",
          `Every public expectation failed. The private mercy did not fail, but it left worse records`,
        ),
        para(
          "p-3",
          `The cult began with the people whose names the official life omits`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "journey and refusal",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} was sent to ${ctx.world.nearbyPlaces[1].displayName} to bless a tax road`,
          true,
        ),
        para(
          "p-2",
          `At each gate, the saint blessed the hungry and refused the road`,
        ),
        quote(
          "quote-1",
          ctx.world.ruler.displayName,
          `Blessing without road is rebellion`,
        ),
        para(
          "p-3",
          `The road was built anyway; the hungry remembered the refusal better than the blessing`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "contested miracle",
      weight: 8,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `The miracle concerns ${s.object}, which either multiplied or was counted honestly for the first time`,
          true,
        ),
        para(
          "p-2",
          `${ctx.world.institutions[0].displayName} says multiplication; ${ctx.world.institutions[1].displayName} says honest counting. Both traditions keep the feast`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "imprisonment and letter",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} was shut below the ${ctx.rng.pick(architectural)} for refusing to name the donor`,
          true,
        ),
        quote(
          "quote-1",
          ctx.world.narrator.displayName,
          `Send oil, not arguments`,
        ),
        para(
          "p-2",
          `The letter did more healing than the release, which came late and loudly`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "relic dispute after burial",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `At burial, three houses claimed the hand and none claimed the debts`,
          true,
        ),
        para(
          "p-2",
          `The hand became ${relicPhrase(ctx.world.relics[0], ctx.rng)} after one winter of argument`,
        ),
        anchor(
          para(
            "p-3",
            `The debts remained in the grave until a later tax clerk discovered devotion`,
          ),
          "ann-hagio-1-anchor",
          "dissent",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: (ctx) => [
        foot(
          "ann-hagio-1",
          "p-3",
          "dissent",
          "hand-dissent",
          "dissent",
          `The tax clerk is praised in ${ctx.world.manuscripts[1].displayName} and cursed in the kitchen copy`,
        ),
      ],
    },
  ];
}

function commentaryVariants(): Variant<SimpleState>[] {
  return [
    {
      id: "line by line gloss",
      weight: 9,
      create: simpleState,
      blocks: (ctx) => [
        quote(
          "quote-1",
          "Lemma",
          `${ctx.world.activeDispute.evidence} stood where the name should be`,
        ),
        para(
          "p-1",
          `On stood, the old reader says the mark had legal force; on name, the younger reader asks whose name was profitable`,
          true,
        ),
        anchor(
          para(
            "p-2",
            `The gloss therefore moves from grammar to accusation without warning, which may be its method`,
          ),
          "ann-commentary-1-anchor",
          "dissent",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: (ctx) => [
        foot(
          "ann-commentary-1",
          "p-2",
          "dissent",
          "hand-dissent",
          "dissent",
          `${ctx.world.institutions[1].displayName} calls the accusation grammar in ceremonial clothes`,
        ),
      ],
    },
    {
      id: "objection and response",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        quote("quote-1", "Source", `The gate counted what the witness forgot`),
        para(
          "p-1",
          `Objection: gates do not count, and witnesses do not forget what taxes require`,
          true,
        ),
        para(
          "p-2",
          `Response: the gate is the clerk, the forgetting is the bribe, and the sentence is shorter than the crime`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "manuscript comparison",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        quote(
          "quote-1",
          ctx.world.manuscripts[0].displayName,
          `The ${ctx.world.relics[0].object} was warm`,
        ),
        quote(
          "quote-2",
          ctx.world.manuscripts[1].displayName,
          `The ${ctx.world.relics[0].object} was worn`,
        ),
        para(
          "p-1",
          `Warm gives a miracle; worn gives a lawsuit. The commentary preserves both and charges the reader with choosing badly`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "legal reading",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        quote("quote-1", "Lemma", `${ctx.world.activeDispute.claimA}`),
        para(
          "p-1",
          `The legal school reads the clause as a limit on oath fees, because ${ctx.world.activeDispute.stakes}`,
          true,
        ),
        para(
          "p-2",
          `The symbolic school reads the same words as a limit on pride, which costs less and so spread faster`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "hostile scholion",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        quote("quote-1", "Lemma", `The bowl answered before the elder`),
        para(
          "p-1",
          `This is not wisdom but bad copying, says the hostile hand`,
          true,
        ),
        para(
          "p-2",
          `Yet the hostile hand explains the line so carefully that later readers cite it as authority`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "damaged word commentary",
      weight: 6,
      create: simpleState,
      blocks: (ctx) => [
        quote("quote-1", "Lemma", `The [ ] of ${ctx.meta.place} was sealed`),
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          estimatedLines: 1,
          reason: "commented word rubbed out before the gloss",
        },
        para(
          "p-1",
          `The commentary offers four meanings for the missing word and rejects the only visible one`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
  ];
}

function epistleVariants(): Variant<SimpleState>[] {
  return [
    {
      id: "request with material proof",
      weight: 9,
      create: simpleState,
      blocks: (ctx, s) => [
        rubric(
          "rubric-1",
          `${ctx.world.narrator.shortName} to ${ctx.meta.audience}`,
          "person",
        ),
        para(
          "p-1",
          `Peace from ${ctx.meta.place}, where the messenger was delayed by ${s.object} and the rain has not paid its debt`,
          true,
        ),
        para(
          "p-2",
          `Send oil, two witnesses, and the copy of ${ctx.world.manuscripts[1].displayName}; do not send another promise wrapped in good grammar`,
        ),
        anchor(
          para(
            "p-3",
            `The bearer is ${ctx.world.scribes[1].displayName} if the sandal holds; otherwise trust the child with ${s.motif} under the sleeve`,
          ),
          "ann-epistle-1-anchor",
          "alternate-witness",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: (ctx) => [
        foot(
          "ann-epistle-1",
          "p-3",
          "witness-note",
          "hand-editor",
          "alternate-witness",
          `The fold mark agrees with ${ctx.world.scribes[1].shortName}, but the seal names another messenger`,
        ),
      ],
    },
    {
      id: "rebuke before greeting",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        para("p-1", `You counted the bowls and forgot the mouths`, true),
        rubric("rubric-1", `after this rebuke, greeting`, "person"),
        para(
          "p-2",
          `${ctx.world.narrator.displayName} sends peace only after naming the injury, which makes the peace more expensive`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "travel account with warning",
      weight: 8,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `We crossed ${ctx.world.nearbyPlaces[0].displayName} with ${s.object} tied under the axle`,
          true,
        ),
        para(
          "p-2",
          `At each hostel the same rumor arrived before us: ${ctx.world.activeDispute.claimB}`,
        ),
        para(
          "p-3",
          `If the rumor reaches you before this letter, burn the rumor and keep the messenger`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "recommendation of messenger",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        rubric("rubric-1", `for ${ctx.world.scribes[2].shortName}`, "person"),
        para(
          "p-1",
          `Receive ${ctx.world.scribes[2].displayName} as you would receive a repaired seal: inspect the crack, then trust the pressure`,
          true,
        ),
        para(
          "p-2",
          `The messenger knows where ${ctx.world.activeDispute.evidence} was hidden and which elder lied about the weather`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "debt dispute",
      weight: 7,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `I did not borrow ${s.object}; I borrowed the use of it until the feast ended`,
          true,
        ),
        para(
          "p-2",
          `If the feast has not ended because your singers keep adding verses, the fault is not mine`,
        ),
        anchor(
          para(
            "p-3",
            `Pay the oil-bearer anyway, for he has suffered theology long enough`,
          ),
          "ann-epistle-1-anchor",
          "colophon",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: () => [
        foot(
          "ann-epistle-1",
          "p-3",
          "complaint",
          "hand-later",
          "colophon",
          `The oil-bearer underlines this line twice`,
        ),
      ],
    },
    {
      id: "unfinished prison letter",
      weight: 6,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `The cell below the ${ctx.rng.pick(architectural)} is dry, which is more than can be said for the doctrine of my accusers`,
          true,
        ),
        para(
          "p-2",
          `Send ${s.object}, but hide it inside bread if the guard can read`,
        ),
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          estimatedLines: ctx.rng.int(2, 4),
          reason: "closing torn away at the fold",
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
  ];
}

function genealogyVariants(): Variant<SimpleState>[] {
  return [
    {
      id: "direct descent",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        {
          id: "genealogy-1",
          type: "genealogy",
          people: [
            ctx.world.ruler,
            ctx.world.narrator,
            ...ctx.world.scribes.slice(0, 3),
          ].map((p, index) => ({
            name: p.displayName,
            title: index === 0 ? "ruler" : p.office,
            uncertain: index === 4,
          })),
        },
        para(
          "p-1",
          `The line is direct only because two siblings are copied as one witness`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "branching siblings",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        rubric(
          "rubric-1",
          `branches of ${ctx.world.primaryPlace.demonym}`,
          "person",
        ),
        {
          id: "genealogy-1",
          type: "genealogy",
          people: [
            ctx.world.ruler,
            ctx.world.scribes[0],
            ctx.world.scribes[1],
          ].map((p) => ({ name: p.displayName, title: p.office })),
        },
        {
          id: "genealogy-2",
          type: "genealogy",
          people: [
            ctx.world.ruler,
            ctx.world.scribes[2],
            ctx.world.narrator,
          ].map((p, index) => ({
            name: p.displayName,
            title: index === 2 ? "disputed heir" : p.office,
            uncertain: index === 2,
          })),
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "adoption stronger than blood",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} is entered before blood heirs because the house counts feeding as begetting`,
          true,
        ),
        {
          id: "genealogy-1",
          type: "genealogy",
          people: [
            ctx.world.ruler,
            ctx.world.narrator,
            ctx.world.scribes[0],
            ctx.world.scribes[1],
          ].map((p, i) => ({
            name: p.displayName,
            title: i === 1 ? "adopted heir" : p.office,
          })),
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "namesake confusion",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        anchor(
          {
            id: "genealogy-1",
            type: "genealogy",
            people: [
              ctx.world.ruler,
              ctx.world.scribes[0],
              ctx.world.scribes[0],
              ctx.world.scribes[2],
            ].map((p, i) => ({
              name: p.displayName,
              title: i === 2 ? "namesake or duplication" : p.office,
              uncertain: i === 2,
            })),
          },
          "ann-genealogy-1-anchor",
          "doubtful-reading",
        ),
        para(
          "p-1",
          `The duplicated name may be a grandson, a copying stumble, or a political mercy`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: () => [
        foot(
          "ann-genealogy-1",
          "genealogy-1",
          "correction",
          "hand-editor",
          "doubtful-reading",
          `The final repeated name is marked with a different ink`,
        ),
      ],
    },
    {
      id: "regnal succession without descent",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        {
          id: "genealogy-1",
          type: "genealogy",
          people: [
            ctx.world.ruler,
            ctx.world.scribes[3],
            ctx.world.narrator,
          ].map((p, i) => ({
            name: p.displayName,
            title: ["ruler", "elected keeper", "court witness"][i],
          })),
        },
        para(
          "p-1",
          `No parent is named because the succession followed the banner, not the bed`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "house collapse",
      weight: 6,
      create: simpleState,
      blocks: (ctx) => [
        {
          id: "genealogy-1",
          type: "genealogy",
          people: [
            ctx.world.ruler,
            ctx.world.scribes[0],
            ctx.world.scribes[1],
          ].map((p) => ({ name: p.displayName, title: p.office })),
        },
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          estimatedLines: 3,
          reason: "collapsed branch scraped from the center column",
        },
        para(
          "p-1",
          `After the gap, only apprentices remain, which is how the house survived without descendants`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
  ];
}

function bestiaryVariants(): Variant<SimpleState>[] {
  const creature = (ctx: FamilyContext, s: SimpleState) =>
    `${s.motif} ${ctx.rng.pick(animalBases)}`;
  return [
    {
      id: "field observation",
      weight: 8,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `The ${creature(ctx, s)} nests in ${ctx.rng.pick(architectural)} cracks near ${ctx.meta.place} and steals ${pluralize(ctx.world.relics[0].object)} after the market bell`,
          true,
        ),
        {
          id: "list-1",
          type: "list",
          ordered: false,
          items: [
            item(
              "i-1",
              `${ctx.world.primaryPlace.demonym} walls and dry ${pluralize(ctx.rng.pick(architectural))}`,
              "habitat",
            ),
            item(
              "i-2",
              `${ctx.rng.pick(plantBases)} mixed with ash for sore wrists`,
              "medicinal-use",
            ),
            item(
              "i-3",
              `Favorable when it faces ${ctx.world.nearbyPlaces[0].displayName}; unlucky when it faces the tax bowl`,
              "omen",
            ),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "life cycle",
      weight: 8,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `The young ${creature(ctx, s)} is pale and eats lamp soot; the old one darkens and eats silence`,
          true,
        ),
        para(
          "p-2",
          `It molts during the dry month, leaving skins shaped like small contracts`,
        ),
        para(
          "p-3",
          `Burning the skin is forbidden unless ${ctx.world.activeDispute.claimA}`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "hunter account",
      weight: 7,
      create: simpleState,
      blocks: (ctx, s) => [
        quote(
          "quote-1",
          ctx.world.scribes[0].displayName,
          `I saw the ${creature(ctx, s)} refuse good bait and take the oath cord`,
        ),
        para(
          "p-1",
          `Hunters therefore bait it with promises, which may explain the quality of the reports`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "medicinal fragment",
      weight: 7,
      create: simpleState,
      blocks: (ctx, s) => [
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `Dry the left wing of the ${creature(ctx, s)} near ${ctx.world.motifPalette[0]}`,
              "medicinal-use",
            ),
            item(
              "i-2",
              `Mix with ${ctx.rng.pick(plantBases)} for wrists swollen by copying`,
              "medicinal-use",
            ),
            item(
              "i-3",
              `Do not use if the creature has faced the court`,
              "prohibition",
            ),
          ],
        },
        anchor(
          para(
            "p-1",
            `The last prohibition is impossible to verify and therefore widely obeyed`,
            true,
          ),
          "ann-bestiary-1-anchor",
          "doubtful-reading",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: () => [
        foot(
          "ann-bestiary-1",
          "p-1",
          "witness-note",
          "hand-later",
          "doubtful-reading",
          `The field hand doubts the court-facing test, not the swelling`,
        ),
      ],
    },
    {
      id: "regional comparison",
      weight: 7,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `In ${ctx.world.nearbyPlaces[0].displayName} the ${creature(ctx, s)} is kept from wells; in ${ctx.world.nearbyPlaces[1].displayName} it is lowered into them to test truth`,
          true,
        ),
        para(
          "p-2",
          `Both customs explain why the animal avoids water and officials`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "legal prohibition",
      weight: 6,
      create: simpleState,
      blocks: (ctx, s) => [
        rubric(
          "rubric-1",
          `rule concerning the ${creature(ctx, s)}`,
          "creature",
        ),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `No one may sell its eggs beside a shrine`,
              "prohibition",
            ),
            item(
              "i-2",
              `No judge may cite its cry as witness unless two children agree`,
              "prohibition",
            ),
            item(
              "i-3",
              `A bite received during tax season counts as political speech`,
              "doubtful-reading",
            ),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
  ];
}

function dreamVariants(): Variant<SimpleState>[] {
  return [
    {
      id: "repeated room",
      weight: 9,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} dreamed of one room entered seven times`,
          true,
        ),
        para(
          "p-2",
          `Each return altered one object: first the lamp, then the bowl, then ${ctx.world.activeDispute.evidence}, and last the dreamer's own hand`,
        ),
        anchor(
          para(
            "p-3",
            `The interpreter says the room is ${ctx.meta.place}; the dissent says it is a sentence trying to remember its subject`,
          ),
          "ann-dream-1-anchor",
          "variant-copy",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: (ctx) => [
        foot(
          "ann-dream-1",
          "p-3",
          "variant",
          "hand-later",
          "variant-copy",
          `${ctx.world.manuscripts[2].displayName} omits the last return`,
        ),
      ],
    },
    {
      id: "journey through impossible architecture",
      weight: 8,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} walked through ${ctx.meta.place} built inside ${s.object}`,
          true,
        ),
        para(
          "p-2",
          `Stairs descended into ceilings; gates opened into smaller gates; a cistern poured upward and left dust behind`,
        ),
        para(
          "p-3",
          `At the center, ${ctx.world.ruler.shortName} asked for a road that would not arrive`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "dead conversation",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `A dead copyist sat beside a living judge and corrected the judge's breathing`,
          true,
        ),
        quote("quote-1", "the dead copyist", `Your verdict lacks a margin`),
        para(
          "p-2",
          `The judge woke with ink on the lip and no verdict in the hand`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "numbered object sequence",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `One ${ctx.world.relics[0].object} filled with rain`,
              "omen",
            ),
            item(
              "i-2",
              `Two gates crossed each other without opening`,
              "place",
            ),
            item("i-3", `Three witnesses shared one mouth`, "person"),
          ],
        },
        para(
          "p-1",
          `The numbers are interpreted as years, fees, or sins depending on who owes money`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "false awakening",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `The dreamer woke, wrote the dream, and then woke again to find the writing older than the hand`,
          true,
        ),
        para(
          "p-2",
          `A third waking is marked by a blank space where the scribe may have refused the pattern`,
        ),
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          estimatedLines: 2,
          reason: "possible third waking erased",
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "shared dream",
      weight: 6,
      create: simpleState,
      blocks: (ctx, s) => [
        para(
          "p-1",
          `${ctx.world.narrator.displayName} and ${ctx.world.scribes[0].displayName} reported the same dream and disagreed only about whose fear was larger`,
          true,
        ),
        para(
          "p-2",
          `The shared image was ${s.object} floating above ${ctx.world.activeDispute.evidence}`,
        ),
        para(
          "p-3",
          `Because two saw it, the court trusted it; because two saw it differently, the court used it twice`,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
  ];
}

function calendarVariants(): Variant<SimpleState>[] {
  return [
    {
      id: "annual feast cycle",
      weight: 9,
      create: simpleState,
      blocks: (ctx, s) => [
        rubric("rubric-1", `${ctx.meta.date} feast cycle`, "date"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `First rain: wash ${s.object} and feed travelers`,
              "ritual-action",
            ),
            item(
              "i-2",
              `Date harvest: sing the short refrain unless ${ctx.world.activeDispute.claimA}`,
              "feast",
            ),
            item(
              "i-3",
              `Dry month: count debts by smoke and not by bowls`,
              "prescription",
            ),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "agricultural schedule",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        rubric(
          "rubric-1",
          `fields under ${ctx.world.primaryPlace.adjective} reckoning`,
          "date",
        ),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `Sow ${ctx.rng.pick(plantBases)} after the second lamp is trimmed`,
              "ritual-action",
            ),
            item(
              "i-2",
              `Repair cistern steps before the goats return`,
              "prescription",
            ),
            item(
              "i-3",
              `Leave one row for the poor and one for disputed witnesses`,
              "feast",
            ),
          ],
        },
        para(
          "p-1",
          `The last row causes lawsuits in prosperous years and gratitude in bad ones`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "court tax calendar",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        rubric("rubric-1", `court dates for oil and road`, "date"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item("i-1", `At new moon, declare oil owed`, "source"),
            item(
              "i-2",
              `At half moon, hear excuses involving broken roads`,
              "person",
            ),
            item(
              "i-3",
              `At dark moon, forgive nothing unless the seal sweats`,
              "prohibition",
            ),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "local versus imperial calendar",
      weight: 8,
      create: simpleState,
      blocks: (ctx) => [
        para(
          "p-1",
          `The imperial month begins when the court sees the moon; ${ctx.meta.place} begins when the cistern hears frogs`,
          true,
        ),
        {
          id: "list-1",
          type: "list",
          ordered: false,
          items: [
            item("i-1", `Imperial copy: fast before the market`, "date"),
            item(
              "i-2",
              `Local copy: fast after the water comes`,
              "variant-copy",
            ),
            item("i-3", `Kitchen copy: fast when oil runs out`, "dissent"),
          ],
        },
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
    {
      id: "intercalation dispute",
      weight: 7,
      create: simpleState,
      blocks: (ctx) => [
        rubric("rubric-1", `missing month`, "lacuna"),
        para(
          "p-1",
          `${ctx.world.institutions[0].displayName} inserts a month for drought; ${ctx.world.institutions[1].displayName} inserts the same month for taxes`,
          true,
        ),
        anchor(
          para(
            "p-2",
            `Both insertions use the name ${titleCase(ritualTerm(ctx.rng, ctx.world))}, which suggests one month with two appetites`,
          ),
          "ann-calendar-1-anchor",
          "variant-copy",
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
      annotations: () => [
        foot(
          "ann-calendar-1",
          "p-2",
          "variant",
          "hand-dissent",
          "variant-copy",
          `The court copy rejects the name but keeps the tax due date`,
        ),
      ],
    },
    {
      id: "damaged saint days",
      weight: 6,
      create: simpleState,
      blocks: (ctx) => [
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `Day of ${ctx.world.scribes[0].shortName}: light one poor lamp`,
              "feast",
            ),
            item("i-2", `Day of the unnamed witness: no court sits`, "person"),
          ],
        },
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          estimatedLines: ctx.rng.int(2, 5),
          reason: "saint names lost in lower calendar",
        },
        para(
          "p-1",
          `The missing days are still observed where the names are forgotten`,
          true,
        ),
        colophon(ctx.meta, ctx.rng, ctx.world),
      ],
    },
  ];
}

export const writers: Record<DocumentFamily, Writer> = {
  chronicle: makeFamilyWriter(chronicleVariants),
  "transmitted-saying": makeFamilyWriter(sayingVariants),
  hymn: makeFamilyWriter(hymnVariants),
  lament: makeFamilyWriter(lamentVariants),
  myth: makeFamilyWriter(makeSimpleVariants("myth")),
  prophecy: makeFamilyWriter(makeSimpleVariants("prophecy")),
  law: makeFamilyWriter(makeSimpleVariants("law")),
  hagiography: makeFamilyWriter(hagiographyVariants()),
  commentary: makeFamilyWriter(commentaryVariants()),
  epistle: makeFamilyWriter(epistleVariants()),
  parable: makeFamilyWriter(parableVariants),
  genealogy: makeFamilyWriter(genealogyVariants()),
  bestiary: makeFamilyWriter(bestiaryVariants()),
  dream: makeFamilyWriter(dreamVariants()),
  calendar: makeFamilyWriter(calendarVariants()),
};
