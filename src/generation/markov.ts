import type { Rng } from "./rng";
import type { CorpusEntry } from "../content/corpus";

const START = "<START>";
const END = "<END>";
export const tokenize = (text: string): string[] =>
  text.match(/<[A-Z_]+>|[A-Za-z]+(?:[’'][A-Za-z]+)?|\d+|[“”‘’"'.,;:!?—-]/g) ?? [];

export function untokenize(tokens: readonly string[]): string {
  return tokens.join(" ").replace(/\s+([.,;:!?])/g, "$1").replace(/([“‘])\s+/g, "$1").replace(/\s+([”’])/g, "$1").replace(/\s+—\s+/g, "—");
}

export interface MarkovModel { order: 1 | 2 | 3; transitions: Map<string, string[]>; sources: readonly CorpusEntry[] }

export function trainMarkov(entries: readonly CorpusEntry[], order: 1 | 2 | 3 = 2): MarkovModel {
  const transitions = new Map<string, string[]>();
  for (const source of entries) for (let weight = 0; weight < (source.weight ?? 1); weight += 1) {
    const trainingTokens = tokenize(source.text);
    const tokens = source.form === "fragment" || source.form === "skeleton"
      ? trainingTokens
      : [...Array(order).fill(START), ...trainingTokens, END];
    for (let i = order; i < tokens.length; i += 1) {
      const key = tokens.slice(i - order, i).join("\u0001");
      const next = transitions.get(key) ?? [];
      next.push(tokens[i]); transitions.set(key, next);
    }
  }
  return { order, transitions, sources: entries };
}

export interface GenerateOptions { minTokens: number; maxTokens: number; required?: readonly string[]; maxIterations?: number }
export function generateMarkov(model: MarkovModel, rng: Rng, options: GenerateOptions): string | undefined {
  let state = Array(model.order).fill(START); const out: string[] = [];
  const cap = Math.min(options.maxIterations ?? options.maxTokens * 4, 256);
  for (let i = 0; i < cap; i += 1) {
    const choices = model.transitions.get(state.join("\u0001"));
    if (!choices?.length) return undefined;
    const next = rng.pick(choices);
    if (next === END) {
      if (out.length < options.minTokens) return undefined;
      const text = untokenize(out);
      if ((options.required ?? []).some((token) => !text.includes(token))) return undefined;
      return text;
    }
    out.push(next); if (out.length >= options.maxTokens) return undefined;
    state = [...state.slice(1), next];
  }
  return undefined;
}
