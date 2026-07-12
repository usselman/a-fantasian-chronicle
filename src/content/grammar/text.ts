import type { Rng } from "../../generation/rng";

export interface Weighted<T> {
  weight: number;
  value: T;
}

export function weightedPick<T>(rng: Rng, choices: readonly Weighted<T>[]): T {
  const total = choices.reduce((sum, choice) => sum + choice.weight, 0);
  if (total <= 0) throw new Error("weightedPick requires positive weight");
  let cursor = rng.next() * total;
  for (const choice of choices) {
    cursor -= choice.weight;
    if (cursor <= 0) return choice.value;
  }
  return choices[choices.length - 1].value;
}

export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:])([^\s”’"'])/g, "$1 $2")
    .replace(/([.!?]){2,}/g, "$1")
    .replace(/,\s*([.!?])/g, "$1")
    .replace(/\bthe the\b/gi, "the")
    .replace(/\b([A-Za-z]+)\s+\1\b/gi, "$1")
    .replace(/\ba ([aeiou])/gi, "an $1")
    .replace(/\ban ([bcdfghjklmnpqrstvwxyz])/gi, "a $1")
    .replace(
      /([.!?][”"']?\s+)([a-z])/g,
      (_, boundary: string, letter: string) =>
        `${boundary}${letter.toUpperCase()}`,
    )
    .trim();
}

export function stripTerminal(text: string): string {
  return cleanText(text).replace(/[.!?;:,\s]+$/g, "");
}

export function capitalizeSentence(text: string): string {
  const clean = cleanText(text);
  const index = clean.search(/[A-Za-z]/);
  if (index < 0) return clean;
  return `${clean.slice(0, index)}${clean[index].toUpperCase()}${clean.slice(index + 1)}`;
}

export function sentence(text: string, terminal = "."): string {
  const clean = cleanText(text);
  if (/[.!?][”’"']?$/.test(clean)) return capitalizeSentence(clean);
  const base = stripTerminal(text);
  return capitalizeSentence(`${base}${terminal}`);
}

export function question(text: string): string {
  return sentence(text, "?");
}

export function quoted(text: string): string {
  return `“${sentence(text)}”`;
}

export function joinClauses(
  clauses: readonly string[],
  mode: "and" | "but" | "semicolon" | "period" = "period",
): string {
  const clean = clauses.map(stripTerminal).filter(Boolean);
  if (clean.length === 0) return "";
  if (clean.length === 1) return sentence(clean[0]);
  if (mode === "semicolon") return sentence(clean.join("; "));
  if (mode === "and" || mode === "but") {
    const last = clean[clean.length - 1];
    return sentence(`${clean.slice(0, -1).join(", ")}, ${mode} ${last}`);
  }
  return clean.map((part) => sentence(part)).join(" ");
}

export function articleFor(noun: string): string {
  const clean = cleanText(noun);
  return /^[aeiou]/i.test(clean) ? `an ${clean}` : `a ${clean}`;
}

export function pluralize(noun: string): string {
  const clean = cleanText(noun);
  const irregular: Record<string, string> = {
    knife: "knives",
    "fig knife": "fig knives",
    tally: "tallies",
    child: "children",
    person: "people",
    witness: "witnesses",
    seal: "seals",
  };
  if (irregular[clean]) return irregular[clean];
  if (clean.endsWith("s")) return clean;
  if (clean.endsWith("y") && !/[aeiou]y$/i.test(clean))
    return `${clean.slice(0, -1)}ies`;
  if (/(x|ch|sh)$/.test(clean)) return `${clean}es`;
  return `${clean}s`;
}

export function titleCase(text: string): string {
  return cleanText(text)
    .split(" ")
    .map((word) =>
      /^(of|the|and|in|from|for|at|by|with)$/i.test(word)
        ? word.toLowerCase()
        : `${word.charAt(0).toUpperCase()}${word.slice(1)}`,
    )
    .join(" ")
    .replace(/^./, (match) => match.toUpperCase());
}

export function listJoin(values: readonly string[]): string {
  const clean = values.map(cleanText).filter(Boolean);
  if (clean.length === 0) return "";
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")}, and ${clean[clean.length - 1]}`;
}
