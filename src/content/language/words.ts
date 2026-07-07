import type { Rng } from "../../generation/rng";
import type { PhonologyProfile } from "./phonology";

export type WordKind =
  | "person"
  | "place"
  | "dynasty"
  | "ritual"
  | "divine"
  | "office"
  | "inscription"
  | "institution"
  | "manuscript"
  | "relic"
  | "law"
  | "market"
  | "household"
  | "season"
  | "border"
  | "scribal";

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

function categoryWeights(
  kind: WordKind,
): readonly { value: string; weight: number }[] {
  const common = [
    { value: "omc", weight: 26 },
    { value: "omvmc", weight: 26 },
    { value: "ovc", weight: 16 },
    { value: "compound", weight: 12 },
    { value: "redup", weight: 4 },
    { value: "suffixal", weight: 10 },
    { value: "trisyllable", weight: 6 },
  ];
  const byKind: Partial<
    Record<WordKind, readonly { value: string; weight: number }[]>
  > = {
    person: [
      { value: "omc", weight: 28 },
      { value: "omvmc", weight: 28 },
      { value: "ovc", weight: 18 },
      { value: "suffixal", weight: 16 },
      { value: "compound", weight: 6 },
      { value: "redup", weight: 2 },
      { value: "trisyllable", weight: 2 },
    ],
    place: [
      { value: "omc", weight: 20 },
      { value: "omvmc", weight: 18 },
      { value: "ovc", weight: 12 },
      { value: "compound", weight: 24 },
      { value: "locative", weight: 18 },
      { value: "trisyllable", weight: 8 },
    ],
    dynasty: [
      { value: "omvmc", weight: 22 },
      { value: "suffixal", weight: 26 },
      { value: "patronymic", weight: 22 },
      { value: "compound", weight: 16 },
      { value: "trisyllable", weight: 10 },
      { value: "redup", weight: 4 },
    ],
    ritual: [
      { value: "compound", weight: 28 },
      { value: "redup", weight: 16 },
      { value: "suffixal", weight: 20 },
      { value: "trisyllable", weight: 20 },
      { value: "omvmc", weight: 12 },
      { value: "ovc", weight: 4 },
    ],
    divine: [
      { value: "redup", weight: 28 },
      { value: "trisyllable", weight: 22 },
      { value: "compound", weight: 18 },
      { value: "suffixal", weight: 16 },
      { value: "omvmc", weight: 12 },
      { value: "ovc", weight: 4 },
    ],
    institution: [
      { value: "compound", weight: 30 },
      { value: "suffixal", weight: 22 },
      { value: "locative", weight: 16 },
      { value: "trisyllable", weight: 14 },
      { value: "omvmc", weight: 12 },
      { value: "omc", weight: 6 },
    ],
    manuscript: [
      { value: "inscriptional", weight: 28 },
      { value: "compound", weight: 24 },
      { value: "trisyllable", weight: 16 },
      { value: "suffixal", weight: 14 },
      { value: "omvmc", weight: 12 },
      { value: "redup", weight: 6 },
    ],
    relic: [
      { value: "ovc", weight: 16 },
      { value: "omc", weight: 16 },
      { value: "compound", weight: 22 },
      { value: "suffixal", weight: 24 },
      { value: "inscriptional", weight: 14 },
      { value: "redup", weight: 8 },
    ],
    law: [
      { value: "suffixal", weight: 28 },
      { value: "compound", weight: 24 },
      { value: "trisyllable", weight: 18 },
      { value: "inscriptional", weight: 16 },
      { value: "omvmc", weight: 10 },
      { value: "ovc", weight: 4 },
    ],
    market: [
      { value: "ovc", weight: 22 },
      { value: "omc", weight: 20 },
      { value: "compound", weight: 20 },
      { value: "suffixal", weight: 20 },
      { value: "trisyllable", weight: 12 },
      { value: "redup", weight: 6 },
    ],
    household: [
      { value: "omc", weight: 24 },
      { value: "omvmc", weight: 22 },
      { value: "suffixal", weight: 22 },
      { value: "patronymic", weight: 14 },
      { value: "compound", weight: 12 },
      { value: "redup", weight: 6 },
    ],
    season: [
      { value: "trisyllable", weight: 26 },
      { value: "redup", weight: 18 },
      { value: "compound", weight: 18 },
      { value: "suffixal", weight: 18 },
      { value: "omvmc", weight: 12 },
      { value: "ovc", weight: 8 },
    ],
    border: [
      { value: "locative", weight: 28 },
      { value: "compound", weight: 26 },
      { value: "omc", weight: 16 },
      { value: "omvmc", weight: 14 },
      { value: "suffixal", weight: 10 },
      { value: "trisyllable", weight: 6 },
    ],
    scribal: [
      { value: "inscriptional", weight: 30 },
      { value: "suffixal", weight: 24 },
      { value: "compound", weight: 18 },
      { value: "trisyllable", weight: 12 },
      { value: "omvmc", weight: 10 },
      { value: "redup", weight: 6 },
    ],
  };
  return byKind[kind] ?? common;
}

function categorySuffixes(
  kind: WordKind,
  profile: PhonologyProfile,
  rng: Rng,
): readonly string[] {
  const shared = [...profile.suffixes];
  const byKind: Partial<Record<WordKind, readonly string[]>> = {
    person: ["el", "an", "eth", "or", "ai", "un"],
    place: ["on", "um", "ath", "et", "ur", "ash"],
    dynasty: ["id", "un", "ari", "oth", "ai", "esh"],
    ritual: ["eth", "oth", "um", "ai", "or", "at"],
    divine: ["el", "ai", "oth", "um", "or", "esh"],
    office: ["ar", "or", "an", "et", "um", "ek"],
    inscription: ["at", "eth", "um", "oth", "ek", "ai"],
    institution: ["ar", "on", "et", "ari", "um", "oth"],
    manuscript: ["eth", "at", "um", "oth", "ek", "ai"],
    relic: ["or", "et", "um", "ash", "ai", "un"],
    law: ["at", "eth", "un", "oth", "im", "ek"],
    market: ["an", "ur", "ek", "um", "ai", "oth"],
    household: ["an", "et", "id", "un", "el", "ari"],
    season: ["ai", "oth", "um", "eth", "ar", "un"],
    border: ["on", "ash", "ur", "et", "um", "ari"],
    scribal: ["at", "eth", "ek", "um", "oth", "im"],
  };
  return [...(byKind[kind] ?? []), ...shared].filter((suffix, index, arr) => {
    return arr.indexOf(suffix) === index && (suffix || rng.chance(0));
  });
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
    const shape = weighted(rng, categoryWeights(kind));
    const onset = rng.pick(profile.onsets);
    const medial = rng.pick(profile.medials);
    const coda = rng.pick(profile.codas);
    const vowel = rng.pick(profile.vowels);
    const vowel2 = rng.pick(profile.vowels);
    const suffix = rng.pick(categorySuffixes(kind, profile, rng));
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
              : shape === "suffixal"
                ? `${onset}${medial}${suffix}`
                : shape === "trisyllable"
                  ? `${onset}${vowel}${rng.pick(profile.codas)}${rng.pick(profile.medials)}${suffix}`
                  : shape === "locative"
                    ? `${onset}${medial}${rng.pick(["on", "um", "ath", "ur", "esh"])}`
                    : shape === "patronymic"
                      ? `${onset}${medial}${rng.pick(["id", "un", "ari", "oth"])}`
                      : shape === "inscriptional"
                        ? `${onset}${rng.pick(profile.vowels)}${rng.pick(profile.medials)}${rng.pick(["at", "eth", "ek", "oth"])}`
                        : `${onset}${vowel}${onset.toLowerCase()}${suffix}`;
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
