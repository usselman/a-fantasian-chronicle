import type { FolioWorld } from "../entities/types";
import {
  createDiscourse,
  colophonText,
  eventClause,
  materialObject,
  personRef,
  placeRef,
  relicPhrase,
  ritualTerm,
  sentence,
  witnessDispute,
} from "../grammar/realize";
import {
  animalBases,
  architectural,
  joinList,
  plantBases,
} from "../lexicon/domains";
import type {
  AnnotationEntry,
  FolioMetadata,
  ManuscriptBlock,
  SigilRole,
} from "../../generation/model";
import type { Rng } from "../../generation/rng";

export interface DocumentPlan {
  variant: string;
  blocks: ManuscriptBlock[];
  annotations: AnnotationEntry[];
}

type Writer = (
  meta: FolioMetadata,
  rng: Rng,
  world: FolioWorld,
) => DocumentPlan;
const para = (id: string, text: string, dropcap = false): ManuscriptBlock => ({
  id,
  type: "paragraph",
  text,
  dropcap,
});
const rubric = (
  id: string,
  text: string,
  sigilRole: SigilRole,
): ManuscriptBlock => ({ id, type: "rubric", text, sigilRole });
const item = (id: string, text: string, sigilRole: SigilRole) => ({
  id,
  text,
  sigilRole,
});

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
    text,
    placement: "footnote",
    accessibleDescription: `${kind.replace("-", " ")} note`,
  };
}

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
            text,
            annotationId: `${id}-annotation`,
            sigilRole: "canonical-interpolation",
          },
        ],
      }
    : block;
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
    text: colophonText(rng, world),
  };
}

function acceptedAnnotation(
  id: string,
  blockId: string,
  text = "The receiving hand admits this clause into the read copy.",
): AnnotationEntry {
  return {
    id,
    targetBlockId: blockId,
    textualLayer: "recognized-later",
    canonicalStatus: "accepted-interpolation",
    handId: "hand-later",
    kind: "canonical-addition",
    sigilRole: "canonical-interpolation",
    text,
    placement: "inline",
    accessibleDescription: "canonical later addition",
  };
}

function movement(rng: Rng, world: FolioWorld, label: string): string {
  const d = createDiscourse();
  return sentence(rng, [
    `${label} ${eventClause(rng, world, d)}`,
    witnessDispute(rng, world),
    `${materialObject(rng, world)} was set beside ${placeRef(world.primaryPlace, d, rng)}`,
  ]);
}

function blocksFromMovements(
  rng: Rng,
  world: FolioWorld,
  ids: string[],
  opening: string,
): ManuscriptBlock[] {
  return ids.map((id, index) =>
    para(
      id,
      index === 0
        ? opening
        : movement(
            rng,
            world,
            rng.pick([
              "Afterward",
              "Then",
              "By the next copying",
              "In the lower witness",
              "Against this",
            ]),
          ),
      index === 0,
    ),
  );
}

const variants = {
  chronicle: [
    "annal entry",
    "siege sequence",
    "reign summary",
    "tax revolt dossier",
    "relic translation",
    "succession crisis",
  ],
  "transmitted-saying": [
    "long chain",
    "rival chain",
    "missing transmitter",
    "saying first",
    "household saying",
  ],
  hymn: [
    "antiphonal hymn",
    "litany",
    "procession hymn",
    "work song",
    "funeral hymn",
  ],
  lament: [
    "city lament",
    "personal elegy",
    "failed harvest",
    "lost manuscript",
    "dry cistern",
  ],
  myth: [
    "origin of ink",
    "naming myth",
    "divine quarrel",
    "ritual etiology",
    "drought myth",
  ],
  prophecy: [
    "symbolic vision",
    "conditional oracle",
    "numbered signs",
    "animal omen",
    "claimed fulfillment",
  ],
  law: [
    "case law",
    "compensation table",
    "oath procedure",
    "tax remission",
    "regional statute",
  ],
  hagiography: [
    "childhood sign",
    "journey",
    "kitchen miracle",
    "relic dispute",
    "contested sainthood",
  ],
  commentary: [
    "line gloss",
    "legal reading",
    "hostile scholion",
    "school comparison",
    "manuscript comparison",
  ],
  epistle: [
    "rebuke",
    "request for aid",
    "travel report",
    "messenger note",
    "fragmented closing",
  ],
  parable: [
    "two workers",
    "traveler and host",
    "judge and widow",
    "artisan and apprentice",
    "tax collector",
  ],
  genealogy: [
    "linear descent",
    "branching descent",
    "regnal succession",
    "disputed parentage",
    "adoption record",
  ],
  bestiary: [
    "field description",
    "medical fragment",
    "omen list",
    "life cycle",
    "regional variant",
  ],
  dream: [
    "impossible city",
    "animal transformation",
    "drowned city",
    "dead conversation",
    "dream within dream",
  ],
  calendar: [
    "feast list",
    "agricultural calendar",
    "omen calendar",
    "tax dates",
    "disputed intercalation",
  ],
} as const;

export const writers: Record<FolioMetadata["family"], Writer> = {
  chronicle: (m, rng, world) => {
    const variant = rng.pick(variants.chronicle);
    const d = createDiscourse();
    const opening = `In ${m.date}, under ${personRef(world.ruler, d, rng)}, the ${variant} was entered at ${placeRef(world.primaryPlace, d, rng)} because ${world.activeDispute.stakes}.`;
    const p2 = anchor(
      para(
        "p-2",
        `${witnessDispute(rng, world)}. The public evidence was ${world.activeDispute.evidence}; the private evidence was ${materialObject(rng, world)} hidden under the archive bench.`,
      ),
      "ann-chronicle-1-anchor",
      "alternate-witness",
    );
    const p3 = addition(
      para("p-3", movement(rng, world, "The administrative response says")),
      "chronicle-add-1",
      `A received clause adds the ${ritualTerm(rng, world)} payment, though no scribe agrees who paid it.`,
    );
    return {
      variant,
      blocks: [
        rubric("rubric-1", `${m.folioNumber} ${m.place}`, "source"),
        para("p-1", opening, true),
        p2,
        p3,
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-chronicle-1",
          "p-2",
          "witness-note",
          "hand-later",
          "alternate-witness",
          `${world.activeDispute.partyB} preserves the opposite order because ${world.activeDispute.stakes}.`,
        ),
        acceptedAnnotation("chronicle-add-1-annotation", "p-3"),
      ],
    };
  },
  "transmitted-saying": (m, rng, world) => {
    const variant = rng.pick(variants["transmitted-saying"]);
    const chain = [
      world.scribes[1],
      world.narrator,
      world.scribes[2],
      world.ruler,
    ].slice(0, rng.int(3, 4));
    const chainText = chain.map((p) => p.displayName).join(" received from ");
    const saying = rng.pick([
      `Do not count the ${world.motifPalette[0]} before the hand that lowered it.`,
      `A sealed ${world.relics[0].object} remembers the debt even when the debtor sings.`,
      `The gate opens twice: once for the witness and once for the witness who forgot the bowl.`,
    ]);
    return {
      variant,
      blocks: [
        rubric("rubric-1", `${variant} beside ${m.place}`, "person"),
        para(
          "p-1",
          `${chainText}; the last name is rubbed thin but the ${world.motifPalette[1]} stain remains.`,
          true,
        ),
        {
          id: "quote-1",
          type: "quotation",
          speaker: world.narrator.displayName,
          text: saying,
        },
        anchor(
          para(
            "p-2",
            `${witnessDispute(rng, world)}. In the ${world.primaryPlace.adjective} wording the saying governs ${ritualTerm(rng, world)}; in the archive wording it governs witness fees.`,
          ),
          "ann-saying-1-anchor",
          "doubtful-reading",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-saying-1",
          "p-2",
          "correction",
          "hand-editor",
          "doubtful-reading",
          `The uncertain transmitter is probably ${world.scribes[3].displayName}, not the ruler.`,
        ),
      ],
    };
  },
  hymn: (m, rng, world) => {
    const variant = rng.pick(variants.hymn);
    const refrain = rng.pick([
      `Return the ${world.motifPalette[0]} to ${m.place}.`,
      `Lower the lamp, raise the ${ritualTerm(rng, world)}.`,
      `Let the gate answer in ${world.motifPalette[1]}.`,
    ]);
    const frame = rng.pick(["Remember", "Lift", "Measure", "Carry"]);
    return {
      variant,
      blocks: [
        rubric(
          "rubric-1",
          `${variant} for ${world.institutions[0].displayName}`,
          "feast",
        ),
        {
          id: "verse-1",
          type: "verse",
          refrain,
          lines: [
            `${frame} ${world.primaryPlace.demonym}, keeper of ${world.motifPalette[0]},`,
            `${frame.toLowerCase()} the ${materialObject(rng, world)},`,
            `${frame.toLowerCase()} the witness who could not name the ruler.`,
          ],
        },
        anchor(
          {
            id: "verse-2",
            type: "verse",
            refrain,
            lines: [
              `Let ${relicPhrase(world.relics[0], rng)} be weighed without shouting,`,
              `let ${world.activeDispute.evidence} remain under the cloth,`,
              `let ${world.scribes[0].shortName} finish one unbroken line.`,
            ],
          },
          "ann-hymn-1-anchor",
          "correction",
        ),
        para(
          "p-1",
          `The lower choir changes the last phrase when ${world.activeDispute.stakes}; the melody survives as three small sigils and a smear of ${world.motifPalette[1]}.`,
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-hymn-1",
          "verse-2",
          "correction",
          "hand-later",
          "correction",
          `The melody sign was shifted after ${world.activeDispute.evidence} became disputed.`,
        ),
      ],
    };
  },
  lament: (m, rng, world) => {
    const variant = rng.pick(variants.lament);
    return {
      variant,
      blocks: [
        {
          id: "verse-1",
          type: "verse",
          lines: [
            `O ${m.place}, your ${rng.pick(architectural)} keeps no shadow.`,
            `I asked for ${relicPhrase(world.relics[0], rng)}; they brought ${materialObject(rng, world)}.`,
            `I asked who omitted the name; the ledger answered with dust.`,
          ],
        },
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          reason: `${variant} abraded by ${world.motifPalette[0]}`,
          estimatedLines: rng.int(2, 6),
        },
        anchor(
          para(
            "p-1",
            `${witnessDispute(rng, world)}. By evening the singers named one household object instead of the ruler, and the object sounded more faithful.`,
          ),
          "ann-lament-1-anchor",
          "dissent",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-lament-1",
          "p-1",
          "dissent",
          "hand-dissent",
          "dissent",
          `A border reader insists the lament belongs to ${world.nearbyPlaces[0].displayName}, not ${m.place}.`,
        ),
      ],
    };
  },
  myth: (m, rng, world) => {
    const variant = rng.pick(variants.myth);
    const being = world.phonology
      ? `${world.ritualTerms[0][0].toUpperCase()}${world.ritualTerms[0].slice(1)}-Below`
      : "The Below";
    const p3 = addition(
      para(
        "p-3",
        `This is why ${world.institutions[0].displayName} opens the kitchen door before the archive door, even when the rain has not begun.`,
      ),
      "myth-add-1",
      `The ${world.nearbyPlaces[1].adjective} ending says ${being} answered from inside a fish.`,
    );
    return {
      variant,
      blocks: [
        para(
          "p-1",
          `Before ${m.place} had a name, ${being} hid the first oath in ${materialObject(rng, world)} and traded the first tax for a mouthful of salt.`,
          true,
        ),
        para(
          "p-2",
          `The oath cracked when ${personRef(world.narrator, createDiscourse(), rng)} argued with the wind. From the crack came ${joinList([ritualTerm(rng, world), world.activeDispute.evidence, relicPhrase(world.relics[0], rng)])}.`,
        ),
        p3,
        colophon(m, rng, world),
      ],
      annotations: [
        acceptedAnnotation(
          "myth-add-1-annotation",
          "p-3",
          `The ${world.nearbyPlaces[1].adjective} ending is accepted in festival copies.`,
        ),
      ],
    };
  },
  prophecy: (m, rng, world) => {
    const variant = rng.pick(variants.prophecy);
    return {
      variant,
      blocks: [
        rubric("rubric-1", `${variant} of ${m.place}`, "omen"),
        para(
          "p-1",
          `When the ${rng.pick(animalBases)} crossed the court backward, ${m.narrator} folded ${materialObject(rng, world)} into a basin and spoke of ${world.activeDispute.stakes}.`,
          true,
        ),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `Set ${relicPhrase(world.relics[0], rng)} beneath untrimmed lamps.`,
              "prescription",
            ),
            item(
              "i-2",
              `Do not trust the witness who names ${world.activeDispute.evidence} twice.`,
              "prohibition",
            ),
            item(
              "i-3",
              `Carry ${ritualTerm(rng, world)} around the ${rng.pick(architectural)} before dawn.`,
              "ritual-action",
            ),
          ],
        },
        anchor(
          para(
            "p-2",
            `The defenders say the oracle was fulfilled in miniature; the opponents say the omen was merely hungry.`,
          ),
          "ann-prophecy-1-anchor",
          "dissent",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-prophecy-1",
          "p-2",
          "dissent",
          "hand-dissent",
          "dissent",
          `The failed date is preserved only in ${world.manuscripts[1].displayName}.`,
        ),
      ],
    };
  },
  law: (m, rng, world) => {
    const variant = rng.pick(variants.law);
    return {
      variant,
      blocks: [
        rubric("rubric-1", `${variant} for ${m.audience}`, "source"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `Whoever breaks ${relicPhrase(world.relics[0], rng)} at ${m.place} shall replace it with ${materialObject(rng, world)}.`,
              "prescription",
            ),
            item(
              "i-2",
              `Unless ${world.activeDispute.claimA}, no witness may collect the ${ritualTerm(rng, world)} fee.`,
              "prohibition",
            ),
            item(
              "i-3",
              `If ${world.activeDispute.claimB}, summon ${world.institutions[1].displayName} and a kitchen elder.`,
              "person",
            ),
            item(
              "i-4",
              `The penalty is ${rng.int(2, 9)} bowls, one unlit lamp, and silence until noon.`,
              "correction",
            ),
          ],
        },
        anchor(
          para(
            "p-1",
            `The regional copy reverses clauses two and three, which has produced more fines than justice.`,
          ),
          "ann-law-1-anchor",
          "variant-copy",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-law-1",
          "p-1",
          "variant",
          "hand-editor",
          "variant-copy",
          `${world.institutions[2].displayName} defends the reversal because ${world.activeDispute.stakes}.`,
        ),
      ],
    };
  },
  hagiography: (m, rng, world) => {
    const variant = rng.pick(variants.hagiography);
    return {
      variant,
      blocks: blocksFromMovements(
        rng,
        world,
        ["p-1", "p-2", "p-3"],
        `${m.narrator} entered ${m.place} carrying ${materialObject(rng, world)} and no gift except a bad singing voice.`,
      )
        .map((block, index) =>
          index === 2
            ? anchor(block, "ann-hagio-1-anchor", "alternate-witness")
            : block,
        )
        .concat([colophon(m, rng, world)]),
      annotations: [
        foot(
          "ann-hagio-1",
          "p-3",
          "witness-note",
          "hand-later",
          "alternate-witness",
          `The healing is denied in ${world.manuscripts[2].displayName}, but the unpaid lamp oil is not.`,
        ),
      ],
    };
  },
  commentary: (m, rng, world) => {
    const variant = rng.pick(variants.commentary);
    return {
      variant,
      blocks: [
        {
          id: "quote-1",
          type: "quotation",
          speaker: "Lemma",
          text: rng.pick([
            `The ${world.relics[0].object} was warm though no hand held it.`,
            `The gate counted what the witness forgot.`,
            `${world.activeDispute.evidence} stood where the name should be.`,
          ]),
        },
        para(
          "p-1",
          `The ${variant} reads this as a rule about ${ritualTerm(rng, world)}, not a miracle. ${witnessDispute(rng, world)}.`,
          true,
        ),
        anchor(
          para(
            "p-2",
            `A rival school calls the reading clever, which in this manuscript is not praise.`,
          ),
          "ann-commentary-1-anchor",
          "dissent",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-commentary-1",
          "p-2",
          "dissent",
          "hand-dissent",
          "dissent",
          `${world.institutions[1].displayName} objects with a grammar note and a stain.`,
        ),
      ],
    };
  },
  epistle: (m, rng, world) => {
    const variant = rng.pick(variants.epistle);
    return {
      variant,
      blocks: [
        rubric(
          "rubric-1",
          `${world.narrator.shortName} to ${m.audience}`,
          "person",
        ),
        para(
          "p-1",
          `Peace from ${m.place}, where ${materialObject(rng, world)} has delayed the messenger and the rain has not paid its debt.`,
          true,
        ),
        para(
          "p-2",
          `Do not let the court hurry ${world.activeDispute.kind}. Ask for ${world.activeDispute.evidence}, then read the names aloud before the ${rng.pick(architectural)}.`,
        ),
        anchor(
          para(
            "p-3",
            `The bearer is ${world.scribes[1].displayName} if the sandal holds; otherwise trust the child with ${world.motifPalette[0]} under the sleeve.`,
          ),
          "ann-epistle-1-anchor",
          "alternate-witness",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-epistle-1",
          "p-3",
          "witness-note",
          "hand-editor",
          "alternate-witness",
          `The fold mark agrees with ${world.scribes[1].shortName}, but the seal names another messenger.`,
        ),
      ],
    };
  },
  parable: (m, rng, world) => {
    const variant = rng.pick(variants.parable);
    const actors = [
      rng.pick(["judge", "dyer", "novice", "widow", "tax clerk"]),
      rng.pick(["host", "apprentice", "lamp keeper", "farmer", "gate child"]),
    ];
    return {
      variant,
      blocks: [
        para(
          "p-1",
          `A ${actors[0]} and a ${actors[1]} argued beside ${m.place} over who owned the shadow of ${materialObject(rng, world)}.`,
          true,
        ),
        para(
          "p-2",
          `One measured the shadow, one priced it, and one warmed empty hands over it. Therefore ${world.narrator.shortName} said: keep the object first, then litigate its darkness.`,
        ),
        anchor(
          para(
            "p-3",
            `Some apply this to ${world.activeDispute.stakes}; others say it concerns soup. The poorer interpretation has fed more people.`,
          ),
          "ann-parable-1-anchor",
          "dissent",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-parable-1",
          "p-3",
          "dissent",
          "hand-dissent",
          "dissent",
          `The dissent may be older because it remembers the price of ${world.motifPalette[1]}.`,
        ),
      ],
    };
  },
  genealogy: (m, rng, world) => {
    const variant = rng.pick(variants.genealogy);
    const people = [
      world.ruler,
      world.narrator,
      ...world.scribes.slice(0, 3),
    ].map((person, index) => ({
      name: person.displayName,
      title: index === 0 ? "ruler" : person.office,
      uncertain: index === 4,
    }));
    return {
      variant,
      blocks: [
        rubric(
          "rubric-1",
          `${variant} of ${world.primaryPlace.demonym}`,
          "person",
        ),
        anchor(
          { id: "genealogy-1", type: "genealogy", people },
          "ann-genealogy-1-anchor",
          "doubtful-reading",
        ),
        para(
          "p-1",
          `The ordinal numbers agree with ${world.activeDispute.evidence} but not with ${world.manuscripts[1].displayName}. A branch enters through ${world.motifPalette[0]} and leaves by adoption.`,
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-genealogy-1",
          "genealogy-1",
          "correction",
          "hand-editor",
          "doubtful-reading",
          `The final name is probably a namesake, not a child of itself.`,
        ),
      ],
    };
  },
  bestiary: (m, rng, world) => {
    const variant = rng.pick(variants.bestiary);
    const creature = `${rng.pick(world.motifPalette)} ${rng.pick(animalBases)}`;
    return {
      variant,
      blocks: [
        para(
          "p-1",
          `The ${creature} nests in ${rng.pick(architectural)} cracks near ${m.place}. Its ${rng.pick(["feet", "wings", "horns", "throat"])} carry ${world.motifPalette[0]}, and it steals ${world.relics[0].object}s after the market bell.`,
          true,
        ),
        {
          id: "list-1",
          type: "list",
          ordered: false,
          items: [
            item(
              "i-1",
              `${world.primaryPlace.demonym} walls and dry ${rng.pick(architectural)}s.`,
              "habitat",
            ),
            item(
              "i-2",
              `${rng.pick(plantBases)} mixed with ash for sore wrists.`,
              "medicinal-use",
            ),
            item(
              "i-3",
              `Favorable when it faces ${world.nearbyPlaces[0].displayName}; unlucky when it faces the tax bowl.`,
              "omen",
            ),
          ],
        },
        anchor(
          para(
            "p-2",
            `The claim that it reads seals comes from a child, but the child correctly drew ${world.activeDispute.evidence}.`,
          ),
          "ann-bestiary-1-anchor",
          "doubtful-reading",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-bestiary-1",
          "p-2",
          "witness-note",
          "hand-later",
          "doubtful-reading",
          `The field hand doubts the reading, not the theft.`,
        ),
      ],
    };
  },
  dream: (m, rng, world) => {
    const variant = rng.pick(variants.dream);
    return {
      variant,
      blocks: [
        para(
          "p-1",
          `${m.narrator} dreamed of ${m.place} built inside ${materialObject(rng, world)}, with stairs descending into a sky the color of ${world.motifPalette[0]}.`,
          true,
        ),
        para(
          "p-2",
          `A procession crossed the ceiling carrying ${relicPhrase(world.relics[0], rng)}. The gates opened inward, then inward again, until every courtyard became a smaller gate.`,
        ),
        anchor(
          para(
            "p-3",
            `One interpreter says the dream concerns ${world.activeDispute.stakes}; another says it concerns the missing ${ritualTerm(rng, world)} syllable.`,
          ),
          "ann-dream-1-anchor",
          "variant-copy",
        ),
        {
          id: "lacuna-1",
          type: "lacuna",
          sigilRole: "lacuna",
          reason: `${variant} interpretation breaks at a spoon mark`,
          estimatedLines: rng.int(1, 4),
        },
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-dream-1",
          "p-3",
          "variant",
          "hand-later",
          "variant-copy",
          `The later interpretation knows ${world.manuscripts[2].displayName}.`,
        ),
      ],
    };
  },
  calendar: (m, rng, world) => {
    const variant = rng.pick(variants.calendar);
    return {
      variant,
      blocks: [
        rubric("rubric-1", `${m.date} / ${variant}`, "date"),
        {
          id: "list-1",
          type: "list",
          ordered: true,
          items: [
            item(
              "i-1",
              `Before sunrise, wash ${materialObject(rng, world)} and leave the water for travelers.`,
              "ritual-action",
            ),
            item(
              "i-2",
              `At noon, eat ${world.motifPalette[0]} with salt unless ${world.activeDispute.claimA}.`,
              "feast",
            ),
            item(
              "i-3",
              `In ${world.primaryPlace.demonym} copies, omit the cloth when ${world.relics[0].displayName} is named.`,
              "prohibition",
            ),
            item(
              "i-4",
              `During drought, substitute ${rng.pick(plantBases)} for ${ritualTerm(rng, world)}.`,
              "correction",
            ),
          ],
        },
        anchor(
          para(
            "p-1",
            `${world.institutions[0].displayName} observes this one day late when ${world.activeDispute.evidence} cannot be found.`,
          ),
          "ann-calendar-1-anchor",
          "variant-copy",
        ),
        colophon(m, rng, world),
      ],
      annotations: [
        foot(
          "ann-calendar-1",
          "p-1",
          "variant",
          "hand-dissent",
          "variant-copy",
          `The court copy rejects the delay but keeps the tax exception.`,
        ),
      ],
    };
  },
};
