import type { Rng } from "../../generation/rng";
import type { PhonologyProfile } from "./phonology";

export type WordKind =
  | "person"
  | "place"
  | "dynasty"
  | "ritual"
  | "divine"
  | "office"
  | "inscription";

function weighted<T>(
  rng: Rng,
  choices: readonly { value: T; weight: number }[],
): T {
  const total = choices.reduce((sum, choice) => sum + choice.weight, 0);
  let roll = rng.next() * total;
  for (const choice of choices) {
    roll -= choice.weight;
    if (roll <= 0) return choice.value;
  }
  return choices[choices.length - 1].value;
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export function repairWord(raw: string, profile: PhonologyProfile): string {
  let word = raw
    .replace(/[^a-zA-Z'-]/g, "")
    .replace(/([a-z])\1{2,}/gi, "$1$1")
    .replace(/[aeiou]{4,}/gi, (match) => match.slice(0, 3))
    .replace(/null/gi, "nul")
    .replace(/nan/gi, "nam")
    .replace(/undefined/gi, "undef")
    .replace(/[-']{2,}/g, "-");
  if (!profile.permitsApostrophe) word = word.replace(/'/g, "");
  if (!profile.permitsHyphen) word = word.replace(/-/g, "");
  if (!/[aeiou]/i.test(word)) word += profile.vowels[0] ?? "a";
  if (word.length > 18) word = word.slice(0, 18).replace(/[-']$/g, "");
  return titleCase(word || "Kolem");
}

export function passesPhonotactics(
  word: string,
  profile: PhonologyProfile,
): boolean {
  if (word.length < 2 || word.length > 18) return false;
  if (!/[aeiou]/i.test(word)) return false;
  if (/null|undefined|nan/i.test(word)) return false;
  const cluster = new RegExp(
    `[^aeiou\\-']{${profile.clusterTolerance + 2},}`,
    "i",
  );
  return !cluster.test(word);
}

export function makeRoot(
  rng: Rng,
  profile: PhonologyProfile,
  kind: WordKind,
): string {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const shape = weighted(rng, [
      { value: "omc", weight: 32 },
      { value: "omvmc", weight: 30 },
      { value: "ovc", weight: 18 },
      {
        value: "compound",
        weight: kind === "ritual" || kind === "inscription" ? 20 : 8,
      },
      {
        value: "redup",
        weight: kind === "divine" || kind === "ritual" ? 10 : 3,
      },
    ]);
    const onset = rng.pick(profile.onsets);
    const medial = rng.pick(profile.medials);
    const coda = rng.pick(profile.codas);
    const vowel = rng.pick(profile.vowels);
    const vowel2 = rng.pick(profile.vowels);
    const joiner =
      profile.permitsHyphen && rng.chance(0.2)
        ? "-"
        : profile.permitsApostrophe && rng.chance(0.12)
          ? "'"
          : "";
    const raw =
      shape === "omc"
        ? `${onset}${medial}${coda}`
        : shape === "omvmc"
          ? `${onset}${medial}${vowel2}${rng.pick(profile.medials)}${coda}`
          : shape === "ovc"
            ? `${onset}${vowel}${coda}`
            : shape === "compound"
              ? `${onset}${medial}${joiner}${rng.pick(profile.onsets)}${rng.pick(profile.codas)}`
              : `${onset}${vowel}${onset.toLowerCase()}${rng.pick(profile.suffixes)}`;
    const repaired = repairWord(raw, profile);
    if (passesPhonotactics(repaired, profile)) return repaired;
  }
  return repairWord(
    `${rng.pick(profile.onsets)}${rng.pick(profile.vowels)}${rng.pick(profile.codas)}`,
    profile,
  );
}

export function deriveAdjective(
  root: string,
  profile: PhonologyProfile,
  rng: Rng,
): string {
  return repairWord(`${root}${rng.pick(profile.demonymSuffixes)}`, profile);
}

export function deriveCollective(
  root: string,
  profile: PhonologyProfile,
  rng: Rng,
): string {
  return repairWord(
    `${root}${rng.pick(["im", "un", "ari", "oth", "et"])}`,
    profile,
  );
}
