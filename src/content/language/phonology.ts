import type { Rng } from "../../generation/rng";
import {
  sourceLetters,
  sourceName1,
  sourceName2,
  sourceName3,
  sourceVowels,
  uniqueFragments,
} from "./phonemes";

export interface PhonologyProfile {
  id: string;
  onsets: readonly string[];
  vowels: readonly string[];
  medials: readonly string[];
  codas: readonly string[];
  syllableWeights: readonly { value: number; weight: number }[];
  suffixes: readonly string[];
  demonymSuffixes: readonly string[];
  permitsApostrophe: boolean;
  permitsHyphen: boolean;
  clusterTolerance: number;
}

function sample<T>(rng: Rng, values: readonly T[], count: number): T[] {
  const copy = [...values];
  const out: T[] = [];
  while (out.length < count && copy.length > 0) {
    out.push(copy.splice(rng.int(0, copy.length - 1), 1)[0]);
  }
  return out;
}

export function createPhonology(seed: string, rng: Rng): PhonologyProfile {
  const onsets = uniqueFragments([...sourceName1, ...sourceLetters]);
  const medials = uniqueFragments(sourceName2);
  const codas = uniqueFragments(sourceName3);
  return {
    id: `phonology-${seed}`,
    onsets: sample(rng, onsets, rng.int(26, 42)),
    vowels: sample(rng, uniqueFragments(sourceVowels), rng.int(5, 8)),
    medials: sample(rng, medials, rng.int(18, 30)),
    codas: sample(rng, codas, rng.int(20, 34)),
    syllableWeights: [
      { value: 1, weight: 12 },
      { value: 2, weight: 54 },
      { value: 3, weight: 28 },
      { value: 4, weight: 6 },
    ],
    suffixes: sample(
      rng,
      ["el", "eth", "un", "ar", "ai", "os", "um", "ek", "or", "at"],
      5,
    ),
    demonymSuffixes: sample(
      rng,
      ["i", "ic", "an", "et", "ari", "un", "ite"],
      4,
    ),
    permitsApostrophe: rng.chance(0.16),
    permitsHyphen: rng.chance(0.22),
    clusterTolerance: rng.int(2, 4),
  };
}
