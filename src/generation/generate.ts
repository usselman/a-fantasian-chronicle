import { writeDocument } from "../content/documents/families";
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
  proseWordCount,
  realizeText,
  selectPassageProfile,
} from "./realization";
import { createFiligreePlan } from "./filigree";

function ornament(
  seed: string,
  family: OrnamentSpec["family"],
  vessel: OrnamentSpec["vessel"],
  sigils: GeneratedFolio["sigils"],
): OrnamentSpec {
  return {
    seed: `${seed}:ornament`,
    vessel,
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
  const hands = createHands(seed, metadata);
  const sigils = createSigilLexicon(`${seed}:${metadata.manuscript}`);
  const chaos = createChaosProfile(seed, metadata);
  const profile = selectPassageProfile(
    createRng(seed + ":length:" + metadata.family),
  );
  const plan = writeDocument(
    metadata,
    world,
    profile,
    createRng(seed + ":form:" + metadata.family),
  );
  const { blocks, annotations } = plan;
  metadata.title = plan.mystery;
  metadata.focus = plan.vessel;
  const pageArt = createPageArt(seed, metadata, chaos);
  trace.push(
    `family variant -> ${plan.variant}`,
    `passage profile -> ${profile.name}`,
    `mystery -> ${plan.mystery}`,
  );

  // Only the copyist's closing line may be recombined. Keep the body intact.
  const closing = createRng(seed + ":colophon");
  if (closing.chance(0.25)) {
    const authored = closing.pick([
      `I finished in ${world.primaryPlace.root} at the first cry of the swifts.`,
      `The reading of ${world.scribes[1].givenName} stands until a better witness arrives.`,
      `I laid down my reed at the mention of ${plan.vessel}.`,
      `Collated with the copy at ${world.nearbyPlaces[0].root} while the light held.`,
    ]);
    const result = realizeText(
      authored,
      metadata.family,
      "colophon",
      world,
      closing,
    );
    const accepted = result.text.split(/\s+/).length <= 24;
    trace.push(
      `realization colophon-1 -> ${accepted ? result.mode : "authored"}; sources=${accepted ? result.sourceIds.join(",") : "authored"}`,
    );
    blocks.push({
      id: "colophon-1",
      type: "colophon",
      handId: "hand-original",
      signature: world.scribes[0].givenName,
      text: accepted ? result.text : authored,
    });
  }
  const art: IllustrationBlock = {
    id: "illustration-1",
    type: "illustration",
    family: metadata.illustrationFamily,
    caption: `Mirrored pixel glyph for ${metadata.focus}`,
    spec: ornament(seed, metadata.illustrationFamily, plan.vessel, sigils),
  };
  const validArtSlots = blocks.flatMap((block, index) =>
    index > 0 &&
    block.type !== "colophon" &&
    blocks[index - 1].type !== "rubric"
      ? [index]
      : [],
  );
  const preferred =
    profile.illustration === "early"
      ? validArtSlots.filter((i) => i <= 2)
      : profile.illustration === "late"
        ? validArtSlots.filter((i) => i >= Math.floor(blocks.length / 2))
        : validArtSlots;
  const artIndex = rng
    .fork("illustration-placement")
    .pick(preferred.length ? preferred : validArtSlots);
  blocks.splice(artIndex, 0, art);
  const filigree = createFiligreePlan(seed, metadata, chaos, blocks);
  trace.push(
    `filigree -> ${filigree.map((spec) => `${spec.scope}:${spec.complexity}:${spec.motif}`).join(",") || "none"}`,
  );
  trace.push(`illustration placement -> ${artIndex}`);
  trace.push(`words -> ${proseWordCount(blocks)}`);
  trace.push(`chaos -> ${chaos.textualStability}`);
  trace.push(`ornament -> ${art.spec.glyphs.map((g) => g.role).join(",")}`);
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
    variant: plan.variant,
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
