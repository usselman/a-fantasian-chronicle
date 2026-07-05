import type { SigilRole, SigilSpec } from "./model";
import { createRng } from "./rng";

export const sigilRoles: SigilRole[] = [
  "later-hand",
  "canonical-interpolation",
  "dissent",
  "correction",
  "alternate-witness",
  "doubtful-reading",
  "lacuna",
  "prohibition",
  "prescription",
  "person",
  "place",
  "date",
  "source",
  "creature",
  "habitat",
  "medicinal-use",
  "omen",
  "feast",
  "ritual-action",
  "variant-copy",
  "colophon",
  "autograph",
  "page-continuation",
];

const primitives = [
  "stem",
  "bar",
  "hook",
  "box",
  "dot",
  "ring",
  "fork",
  "stair",
  "notch",
  "mirror",
];

export function createSigilLexicon(seed: string): Record<SigilRole, SigilSpec> {
  const out = {} as Record<SigilRole, SigilSpec>;
  for (const role of sigilRoles) {
    const rng = createRng(`${seed}:sigil:${role}`);
    const count = rng.int(3, 5);
    out[role] = {
      id: `sigil-${role}`,
      role,
      seed: `${seed}:sigil:${role}`,
      strokes: Array.from({ length: count }, () => rng.pick(primitives)),
      accessibleName: role.replaceAll("-", " "),
    };
  }
  return out;
}
