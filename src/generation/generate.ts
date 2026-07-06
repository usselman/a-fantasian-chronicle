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
  const blocks = plan.blocks;
  const art: IllustrationBlock = {
    id: "illustration-1",
    type: "illustration",
    family: metadata.illustrationFamily,
    caption: `${metadata.illustrationFamily} sigil for ${metadata.focus}`,
    spec: ornament(seed, metadata.illustrationFamily, sigils),
  };
  blocks.splice(Math.min(2, blocks.length), 0, art);
  const annotations = plan.annotations;
  trace.push(`family variant -> ${plan.variant}`);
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
    chaos,
    anomalies,
    warnings: [],
    trace,
  };
}
