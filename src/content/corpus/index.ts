import { families } from "../canon/world";
import { canonicalNotes } from "./annotations/canonical";
import { complaintNotes } from "./annotations/complaints";
import { correctionNotes } from "./annotations/corrections";
import { dissentNotes } from "./annotations/dissent";
import { reconstructionNotes } from "./annotations/reconstructions";
import { variantNotes } from "./annotations/variants";
import { witnessNotes } from "./annotations/witness";
import {
  isDirectOutputEntry,
  narrativeRoles,
  supportedSemanticTokens,
} from "./helpers";
import { chronicleCorpus } from "./prose/chronicle";
import { colophonCorpus } from "./prose/colophons";
import { commentaryCorpus } from "./prose/commentary";
import { dreamCorpus } from "./prose/dream";
import { fragmentCorpus } from "./prose/fragments";
import { globalCorpus } from "./prose/global";
import { lamentCorpus } from "./prose/lament";
import { lawCorpus } from "./prose/law";
import { mythCorpus } from "./prose/myth";
import { parableCorpus } from "./prose/parable";
import { proverbCorpus } from "./prose/proverbs";
import { prophecyCorpus } from "./prose/prophecy";
import { templeCorpus } from "./prose/temple";
import { travelCorpus } from "./prose/travel";
import type { AnnotationKind } from "../../generation/model";
import type { CorpusEntry } from "./types";

export const proseModules = {
  global: globalCorpus,
  chronicle: chronicleCorpus,
  colophons: colophonCorpus,
  temple: templeCorpus,
  myth: mythCorpus,
  parable: parableCorpus,
  dream: dreamCorpus,
  law: lawCorpus,
  commentary: commentaryCorpus,
  proverbs: proverbCorpus,
  prophecy: prophecyCorpus,
  lament: lamentCorpus,
  travel: travelCorpus,
  fragments: fragmentCorpus,
} as const;

export const annotationModules = {
  corrections: correctionNotes,
  dissent: dissentNotes,
  witness: witnessNotes,
  complaints: complaintNotes,
  variants: variantNotes,
  reconstructions: reconstructionNotes,
  canonical: canonicalNotes,
} as const;

// A new corpus file is inert until it is imported and spread through one of
// these registries. Tests compare every registered module with the aggregates.
export const proseCorpus: readonly CorpusEntry[] = Object.values(proseModules).flat();
export const annotationCorpus: readonly CorpusEntry[] = Object.values(annotationModules).flat();

const annotationKinds: readonly AnnotationKind[] = [
  "canonical-addition", "dissent", "correction", "witness-note", "complaint",
  "reconstruction", "variant", "colophon",
];

const words = (text: string): number =>
  text.match(/[A-Za-z]+(?:[’'][A-Za-z]+)?|\d+/g)?.length ?? 0;

const normalizedText = (text: string): string =>
  text.toLowerCase().replace(/<[A-Z_]+>/g, "<slot>").replace(/[^a-z0-9<>]+/g, " ").trim();

const similarity = (left: string, right: string): number => {
  const a = new Set(normalizedText(left).split(" "));
  const b = new Set(normalizedText(right).split(" "));
  const shared = [...a].filter((value) => b.has(value)).length;
  return shared / Math.max(1, new Set([...a, ...b]).size);
};

export interface CorpusAudit {
  errors: string[];
  warnings: string[];
}

export function auditCorpus(entries: readonly CorpusEntry[]): CorpusAudit {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  const texts = new Map<string, string>();
  const supported = new Set<string>(supportedSemanticTokens);
  const validFamilies = new Set<string>([...families, "global"]);
  const validRoles = new Set<string>(narrativeRoles);
  const validKinds = new Set<string>(annotationKinds);

  for (const value of entries) {
    if (ids.has(value.id)) errors.push(`duplicate corpus id ${value.id}`);
    ids.add(value.id);
    if (!value.text.trim()) errors.push(`empty corpus text ${value.id}`);
    if (!validFamilies.has(value.family)) errors.push(`invalid corpus family ${value.id}:${value.family}`);
    if (!validRoles.has(value.role)) errors.push(`invalid corpus role ${value.id}:${value.role}`);
    if (value.annotationKind && !validKinds.has(value.annotationKind)) errors.push(`invalid annotation kind ${value.id}:${value.annotationKind}`);
    if (value.minTokens < 1 || value.maxTokens < value.minTokens) errors.push(`invalid corpus limits ${value.id}`);
    const placeholders = value.text.match(/<[A-Z_]+>/g) ?? [];
    for (const placeholder of placeholders)
      if (!supported.has(placeholder)) errors.push(`unsupported placeholder ${value.id}:${placeholder}`);
    if (new Set(placeholders).size !== value.requiredSlots.length) errors.push(`placeholder metadata mismatch ${value.id}`);
    if (isDirectOutputEntry(value) && !/[.!?][”’"']?$/.test(value.text)) errors.push(`direct output lacks terminal punctuation ${value.id}`);
    if ((value.form === "fragment" || value.form === "skeleton") && value.mayEnd) errors.push(`fragment eligible for standalone output ${value.id}`);
    if (value.form === "complete" && !/[.!?][”’"']?$/.test(value.text)) errors.push(`incomplete text marked complete ${value.id}`);
    if ((value.text.match(/[“”"]/g) ?? []).length % 2) errors.push(`malformed quotes ${value.id}`);
    const textKey = normalizedText(value.text);
    const previous = texts.get(textKey);
    if (previous) errors.push(`duplicate corpus text ${previous}:${value.id}`);
    else texts.set(textKey, value.id);
    const count = words(value.text);
    if (value.annotationKind && (count < value.minTokens || count > value.maxTokens))
      errors.push(`annotation length ${value.id}:${count}`);
  }

  const complete = entries.filter((value) => isDirectOutputEntry(value));
  for (let left = 0; left < complete.length; left += 1) {
    for (let right = left + 1; right < complete.length; right += 1) {
      if (complete[left].role !== complete[right].role) continue;
      const score = similarity(complete[left].text, complete[right].text);
      if (score >= 0.82) warnings.push(`near duplicate ${complete[left].id}:${complete[right].id}:${score.toFixed(2)}`);
    }
  }
  return { errors, warnings };
}

export function validateCorpus(entries: readonly CorpusEntry[]): string[] {
  return auditCorpus(entries).errors;
}

export type {
  CorpusEntry,
  CorpusForm,
  NarrativeRole,
  SemanticToken,
} from "./types";
export {
  isDirectOutputEntry,
  narrativeRoles,
  supportedSemanticTokens,
} from "./helpers";
