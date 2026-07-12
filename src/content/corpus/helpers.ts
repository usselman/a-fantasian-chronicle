import type { AnnotationKind, DocumentFamily } from "../../generation/model";
import type {
  CorpusEntry,
  CorpusForm,
  NarrativeRole,
  SemanticToken,
} from "./types";

export const supportedSemanticTokens: readonly SemanticToken[] = [
  "<RULER>", "<NARRATOR>", "<SCRIBE>", "<PERSON>", "<ROLE_A>",
  "<ROLE_B>", "<PLACE>", "<INSTITUTION>", "<MANUSCRIPT>", "<RELIC>",
  "<OBJECT>", "<RITUAL>", "<MOTIF>", "<DISPUTE_PARTY_A>",
  "<DISPUTE_PARTY_B>", "<CLAIM_A>", "<CLAIM_B>", "<EVIDENCE>",
  "<STAKES>", "<TURN>", "<PRESSURE>",
];

export const narrativeRoles: readonly NarrativeRole[] = [
  "opening", "setting", "action", "witness", "consequence", "reversal",
  "judgment", "ambiguity", "ritual", "lament", "prophecy",
  "interpretation", "correction", "colophon",
];

const slots = (text: string): readonly SemanticToken[] =>
  [...new Set(text.match(/<[A-Z_]+>/g) ?? [])] as SemanticToken[];

export function entry(
  id: string,
  family: DocumentFamily | "global",
  role: NarrativeRole,
  text: string,
  tags: readonly string[],
  weight = 1,
  form: CorpusForm = "complete",
): CorpusEntry {
  return {
    id,
    family,
    variant: "literary-archive",
    role,
    discourse: role,
    tone: tags.includes("lament") ? "grieving" : tags.includes("dream") ? "oneiric" : tags.includes("law") ? "formal" : "archival",
    positions: role === "opening" ? ["begin"] : role === "judgment" || role === "colophon" ? ["end"] : ["middle", "end"],
    mayBegin: role === "opening" || role === "setting",
    mayEnd: role !== "opening" && form !== "fragment" && form !== "skeleton",
    requiredSlots: slots(text),
    optionalSlots: [],
    text,
    form,
    annotationKind: undefined,
    minTokens: form === "fragment" || form === "skeleton" ? 2 : 4,
    maxTokens: 56,
    tags,
    weight,
  };
}

export function entries(
  prefix: string,
  family: DocumentFamily | "global",
  role: NarrativeRole,
  texts: readonly string[],
  tags: readonly string[],
  weight = 1,
  form: CorpusForm = "complete",
): readonly CorpusEntry[] {
  return texts.map((text, index) =>
    entry(`${prefix}-${String(index + 1).padStart(3, "0")}`, family, role, text, tags, weight, form),
  );
}

export function note(
  id: string,
  kind: AnnotationKind,
  text: string,
  tags: readonly string[] = [],
): CorpusEntry {
  const role: NarrativeRole = kind === "correction" ? "correction" : kind === "colophon" ? "colophon" : "witness";
  const limits: Record<AnnotationKind, readonly [number, number]> = {
    "canonical-addition": [3, 12], correction: [2, 12], dissent: [3, 15],
    complaint: [2, 10], "witness-note": [4, 16], variant: [4, 16],
    reconstruction: [5, 22], colophon: [5, 36],
  };
  return {
    ...entry(id, "global", role, text, [kind, "scribal", ...tags]),
    annotationKind: kind,
    minTokens: limits[kind][0],
    maxTokens: limits[kind][1],
  };
}

export function notes(
  prefix: string,
  kind: AnnotationKind,
  texts: readonly string[],
  tags: readonly string[] = [],
): readonly CorpusEntry[] {
  return texts.map((text, index) =>
    note(`${prefix}-${String(index + 1).padStart(3, "0")}`, kind, text, tags),
  );
}

export const isDirectOutputEntry = (value: CorpusEntry): boolean =>
  value.form === "complete" || value.form === "formula";
