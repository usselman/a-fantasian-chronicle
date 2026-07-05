import type { Rng } from "./rng";

export interface Weighted<T> {
  value: T;
  weight?: number;
}

export function choose<T>(
  rng: Rng,
  choices: readonly Weighted<T>[],
  trace: string[],
  label: string,
): T {
  if (choices.length === 0) throw new Error(`No choices for ${label}`);
  const total = choices.reduce((sum, choice) => sum + (choice.weight ?? 1), 0);
  if (total <= 0) throw new Error(`Invalid weights for ${label}`);
  let roll = rng.next() * total;
  for (const choice of choices) {
    roll -= choice.weight ?? 1;
    if (roll <= 0) {
      trace.push(`${label} -> ${String(choice.value)}`);
      return choice.value;
    }
  }
  return choices[choices.length - 1].value;
}

export function sentence(parts: string[]): string {
  const text = parts.join(" ").replace(/\s+/g, " ").trim();
  return text.endsWith(".") || text.endsWith("?") || text.endsWith("!")
    ? text
    : `${text}.`;
}
