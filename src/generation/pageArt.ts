import type { ChaosProfile, FolioMetadata, PageArtSpec } from "./model";
import { createRng } from "./rng";

export function createChaosProfile(
  seed: string,
  meta: FolioMetadata,
): ChaosProfile {
  const rng = createRng(`${seed}:chaos:${meta.manuscript}:${meta.family}`);
  const textualStability = rng.pick([
    "stable",
    "weathered",
    "interpolated",
    "fractured",
  ] as const);
  const damageBias =
    meta.condition.includes("water") || meta.condition.includes("trimmed")
      ? 0.22
      : 0;
  return {
    textualStability,
    rhetoricalDensity: rng.int(3, 8),
    interpolationFrequency:
      textualStability === "interpolated" ? 0.62 : rng.next() * 0.28,
    witnessDisagreement: rng.next(),
    scribalInterference: rng.next() * 0.7,
    symbolicDensity: rng.next(),
    visualOrnamentDensity: rng.next(),
    damageSeverity: Math.min(1, rng.next() * 0.65 + damageBias),
    humorDryness: 0.62 + rng.next() * 0.28,
    narrativeCoherence:
      textualStability === "fractured" ? 0.55 : 0.78 + rng.next() * 0.18,
  };
}

export function createPageArt(
  seed: string,
  meta: FolioMetadata,
  chaos: ChaosProfile,
): PageArtSpec {
  const rng = createRng(`${seed}:page-art:${meta.illustrationFamily}`);
  const density =
    chaos.damageSeverity > 0.7
      ? "damaged"
      : rng.pick([
          "austere",
          "ruled",
          "ornamented",
          "illuminated",
          "overworked",
          "palimpsestic",
        ] as const);
  return {
    seed: `${seed}:page-art`,
    family: meta.illustrationFamily,
    density,
    palette: ["#3b2618", "#9d2f27", "#263f7c", "#356846", "#b58a2a", "#eadfbd"],
    backgroundSeed: `${seed}:art:background`,
    borderSeed: `${seed}:art:border`,
    cornerSeed: `${seed}:art:corners`,
    glyphSeed: `${seed}:art:glyph-field`,
    damageSeed: `${seed}:art:damage`,
    opacity:
      density === "austere" ? 0.12 : density === "overworked" ? 0.22 : 0.16,
    symmetry: rng.pick(["bilateral", "radial", "asymmetric"] as const),
    accessibleDescription: `Faded ${meta.illustrationFamily} illumination for ${meta.focus}, with ${density} border work from ${meta.region}.`,
  };
}
