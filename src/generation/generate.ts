import { writers } from "../content/documents/families";
import { createContext } from "./context";
import type {
  DocumentFamily,
  GeneratedFolio,
  IllustrationBlock,
  OrnamentSpec,
  ScribalAnomaly,
} from "./model";
import { createHands } from "./hands";
import { createChaosProfile, createPageArt } from "./pageArt";
import { createRng } from "./rng";
import { createSigilLexicon } from "./sigils";
import {
  bindSemanticTokens,
  proseWordCount,
  narrativePlanFor,
  realizeAnnotation,
  realizeBlocks,
  selectPassageProfile,
  shapePassage,
  shortenAtBoundary,
} from "./realization";
import { isDirectOutputEntry, proseCorpus } from "../content/corpus";
import { createFiligreePlan } from "./filigree";

function ornament(
  seed: string,
  family: OrnamentSpec["family"],
  sigils: GeneratedFolio["sigils"],
): OrnamentSpec {
  return {
    seed: `${seed}:ornament`,
    family,
    palette: ["#3b2618", "#9d2f27", "#263f7c", "#356846", "#b58a2a"],
    glyphs: [
      sigils.source,
      sigils.place,
      sigils["page-continuation"],
      sigils.colophon,
    ],
  };
}

export function generateFolio(
  seed: string,
  family?: DocumentFamily,
): GeneratedFolio {
  const rng = createRng(seed);
  const trace: string[] = [];
  const { metadata, world } = createContext(seed, rng, family);
  metadata.title = `${metadata.family.replace("-", " ")} from ${metadata.place}`;
  const hands = createHands(seed, metadata);
  const sigils = createSigilLexicon(`${seed}:${metadata.manuscript}`);
  const chaos = createChaosProfile(seed, metadata);
  const pageArt = createPageArt(seed, metadata, chaos);
  const plan = writers[metadata.family](
    metadata,
    rng.fork(`blocks:${metadata.family}`),
    world,
  );
  trace.push(`family variant -> ${plan.variant}`);
  const profile = selectPassageProfile(
    rng.fork(`passage-profile:${metadata.family}`),
  );
  const narrative = narrativePlanFor(metadata.family);
  trace.push(`passage profile -> ${profile.name}`);
  trace.push(`planned required beats -> ${narrative.required.join(", ")}`);
  let blocks = shapePassage(
    plan.blocks,
    profile,
    rng.fork(`narrative-plan:${plan.variant}`),
  );
  const includeColophon = rng.fork("colophon-presence").chance(0.25);
  const authoredColophon = plan.blocks.find((block) => block.type === "colophon");
  blocks = blocks.filter((block) => block.type !== "colophon");
  if (includeColophon && authoredColophon) blocks.push(authoredColophon);
  trace.push(`colophon -> ${includeColophon && authoredColophon ? "present" : "omitted"}`);
  const optionalBeatCount = profile.name === "dense" ? 4 : profile.name === "extended" ? 2 : 0;
  if (optionalBeatCount > 0) {
    const optionalPool = proseCorpus.filter(
      (entry) =>
        isDirectOutputEntry(entry) &&
        (entry.family === metadata.family || entry.family === "global") &&
        !entry.tags.includes("opening"),
    );
    for (let index = 0; index < optionalBeatCount && optionalPool.length; index += 1) {
      const beatRng = rng.fork(`optional-beat:${index}`);
      const source = beatRng.pick(optionalPool);
      optionalPool.splice(optionalPool.indexOf(source), 1);
      blocks.splice(Math.max(1, blocks.length - 1), 0, {
        id: `optional-beat-${index + 1}`,
        type: "paragraph",
        text: bindSemanticTokens(source.text, world, beatRng.fork("binding")),
      });
      trace.push(`selected optional beat -> ${source.role}:${source.id}`);
    }
  }
  if (
    profile.annotationBudget > 0 &&
    plan.annotations.length > 0 &&
    !plan.annotations.some(
      (note) => !note.targetBlockId || blocks.some((block) => block.id === note.targetBlockId),
    )
  ) {
    const targetId = plan.annotations.find((note) => note.targetBlockId)?.targetBlockId;
    const target = plan.blocks.find((block) => block.id === targetId);
    if (target) blocks.push(target);
  }
  blocks = realizeBlocks(
    blocks,
    metadata.family,
    world,
    rng.fork(`realizations:${metadata.family}`),
    trace,
  ).map((block) => {
    if (block.type === "colophon") {
      const shortened = shortenAtBoundary(block.text, 24);
      if (shortened.shortened) trace.push(`colophon shortened -> ${block.id}`);
      return { ...block, text: shortened.text };
    }
    return block.type === "paragraph" && block.additions
      ? {
          ...block,
          additions: block.additions.map((addition) => ({
            ...addition,
            text: shortenAtBoundary(addition.text, 12).text,
          })),
        }
      : block;
  });
  const seenProse = new Set<string>();
  blocks = blocks.filter((block) => {
    if (block.type !== "paragraph" && block.type !== "quotation") return true;
    if (seenProse.has(block.text)) {
      trace.push(`duplicate block removed -> ${block.id}`);
      return false;
    }
    seenProse.add(block.text);
    return true;
  });
  const art: IllustrationBlock = {
    id: "illustration-1",
    type: "illustration",
    family: metadata.illustrationFamily,
    caption: `${metadata.illustrationFamily} sigil for ${metadata.focus}`,
    spec: ornament(seed, metadata.illustrationFamily, sigils),
  };
  const validArtSlots = Array.from({ length: blocks.length + 1 }, (_, i) => i);
  const preferred =
    profile.illustration === "early"
      ? validArtSlots.filter((i) => i <= 2)
      : profile.illustration === "late"
        ? validArtSlots.filter((i) => i >= Math.floor(blocks.length / 2))
        : profile.illustration === "middle"
          ? validArtSlots.filter((i) => i >= 1 && i <= Math.max(1, blocks.length - 1))
          : validArtSlots;
  const artIndex = rng.fork("illustration-placement").pick(preferred.length ? preferred : validArtSlots);
  blocks.splice(artIndex, 0, art);
  const retainedIds = new Set(blocks.map((block) => block.id));
  const annotations = plan.annotations
    .filter((note) => !note.targetBlockId || retainedIds.has(note.targetBlockId))
    .slice(0, profile.annotationBudget)
    .map((note) => {
      const result = realizeAnnotation(
        note,
        world,
        rng.fork(`annotation:${note.kind}:${note.id}`),
      );
      if (result.shortened) trace.push(`annotation shortened -> ${note.id}`);
      return result.note;
    });
  const filigree = createFiligreePlan(seed, metadata, chaos, blocks);
  trace.push(
    `filigree -> ${filigree.map((spec) => `${spec.scope}:${spec.complexity}:${spec.motif}`).join(",") || "none"}`,
  );
  trace.push(`illustration placement -> ${artIndex}`);
  trace.push(`word target -> ${profile.proseWords[0]}-${profile.proseWords[1]}; actual=${proseWordCount(blocks)}`);
  trace.push(`chaos -> ${chaos.textualStability}`);
  trace.push(
    `ornament -> ${ornament(seed, metadata.illustrationFamily, sigils)
      .glyphs.map((g) => g.role)
      .join(",")}`,
  );
  const anomalies: ScribalAnomaly[] = [];
  if (rng.chance(0.62))
    anomalies.push({
      id: "anomaly-1",
      tier: "common",
      description: `The page is ${metadata.condition}.`,
    });
  if (rng.chance(0.22))
    anomalies.push({
      id: "anomaly-2",
      tier: "occasional",
      description: `The scribe ${metadata.scribe} complains of ${metadata.scribalTemperament === "hungry" ? "thin soup" : "cold ink"}.`,
      blockId: blocks[blocks.length - 1]?.id,
    });
  if (rng.chance(0.04))
    anomalies.push({
      id: "anomaly-3",
      tier: "rare",
      description:
        "A recurring glyph appears beside every mention of the gate.",
    });
  return {
    metadata,
    world,
    blocks,
    annotations,
    hands,
    sigils,
    pageArt,
    filigree,
    chaos,
    anomalies,
    warnings: [],
    trace,
  };
}
