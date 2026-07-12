import type { AnnotationKind, DocumentFamily } from "../../generation/model";

export type NarrativeRole =
  | "opening" | "setting" | "action" | "witness" | "consequence"
  | "reversal" | "judgment" | "ambiguity" | "ritual" | "lament"
  | "prophecy" | "interpretation" | "correction" | "colophon";

export type SemanticToken =
  | "<RULER>" | "<NARRATOR>" | "<SCRIBE>" | "<PERSON>" | "<ROLE_A>"
  | "<ROLE_B>" | "<PLACE>" | "<INSTITUTION>" | "<MANUSCRIPT>" | "<RELIC>"
  | "<OBJECT>" | "<RITUAL>" | "<MOTIF>" | "<DISPUTE_PARTY_A>"
  | "<DISPUTE_PARTY_B>" | "<CLAIM_A>" | "<CLAIM_B>" | "<EVIDENCE>"
  | "<STAKES>" | "<TURN>" | "<PRESSURE>";

export type CorpusForm = "complete" | "fragment" | "formula" | "skeleton";

export interface CorpusEntry {
  id: string;
  family: DocumentFamily | "global";
  variant: string;
  role: NarrativeRole;
  discourse: string;
  tone: string;
  positions: readonly ("begin" | "middle" | "end")[];
  mayBegin: boolean;
  mayEnd: boolean;
  requiredSlots: readonly SemanticToken[];
  optionalSlots: readonly SemanticToken[];
  text: string;
  form: CorpusForm;
  annotationKind?: AnnotationKind;
  minTokens: number;
  maxTokens: number;
  tags: readonly string[];
  weight?: number;
}
