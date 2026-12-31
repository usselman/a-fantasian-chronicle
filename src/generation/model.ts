import type { FolioWorld } from "../content/entities/types";
import type { Vessel } from "../content/documents/mysteries";

export type DocumentFamily =
  | "chronicle"
  | "transmitted-saying"
  | "hymn"
  | "lament"
  | "myth"
  | "prophecy"
  | "law"
  | "hagiography"
  | "commentary"
  | "epistle"
  | "parable"
  | "genealogy"
  | "bestiary"
  | "dream"
  | "calendar";

export interface FolioMetadata {
  seed: string;
  family: DocumentFamily;
  manuscript: string;
  era: string;
  date: string;
  region: string;
  place: string;
  tradition: string;
  narrator: string;
  scribe: string;
  audience: string;
  focus: string;
  condition: string;
  reliability: string;
  illustrationFamily: IllustrationFamily;
  scribalTemperament: string;
  title?: string;
  folioNumber: string;
}

export type IllustrationFamily =
  | "icon"
  | "ruler"
  | "beast"
  | "botanical"
  | "city"
  | "wheel"
  | "chart"
  | "seal"
  | "initial"
  | "creature"
  | "object"
  | "mosaic";

export type TextualLayer =
  | "original"
  | "recognized-later"
  | "noncanonical-later"
  | "dissent"
  | "correction"
  | "witness"
  | "complaint"
  | "reconstruction"
  | "damaged"
  | "colophon";

export type CanonicalStatus =
  "canonical" | "accepted-interpolation" | "noncanonical" | "uncertain";

export type HandRole =
  | "original-scribe"
  | "later-corrector"
  | "dissenting-reader"
  | "institutional-editor";

export interface HandIdentity {
  id: string;
  role: HandRole;
  attribution: string;
  chronologicalLayer: string;
  fontFamily: string;
  inkColor: string;
  rotationDeg: number;
  authority: "low" | "medium" | "high" | "contested";
  confidence: "firm" | "probable" | "uncertain";
  maySign: boolean;
}

export type SigilRole =
  | "later-hand"
  | "canonical-interpolation"
  | "dissent"
  | "correction"
  | "alternate-witness"
  | "doubtful-reading"
  | "lacuna"
  | "prohibition"
  | "prescription"
  | "person"
  | "place"
  | "date"
  | "source"
  | "creature"
  | "habitat"
  | "medicinal-use"
  | "omen"
  | "feast"
  | "ritual-action"
  | "variant-copy"
  | "colophon"
  | "autograph"
  | "page-continuation";

export interface SigilSpec {
  id: string;
  role: SigilRole;
  seed: string;
  strokes: string[];
  accessibleName: string;
}

export interface AnnotationAnchor {
  id: string;
  blockId: string;
  label: string;
  sigilRole: SigilRole;
}

export type AnnotationKind =
  | "canonical-addition"
  | "dissent"
  | "correction"
  | "witness-note"
  | "complaint"
  | "reconstruction"
  | "variant"
  | "colophon";

export interface AnnotationEntry {
  id: string;
  targetBlockId?: string;
  anchorId?: string;
  textualLayer: TextualLayer;
  canonicalStatus: CanonicalStatus;
  handId: string;
  kind: AnnotationKind;
  sigilRole: SigilRole;
  text: string;
  placement: "inline" | "footnote" | "interlinear" | "colophon";
  accessibleDescription: string;
  relatedAnnotationId?: string;
}

export interface InlineAddition {
  id: string;
  text: string;
  annotationId: string;
  sigilRole: SigilRole;
}

export type ManuscriptBlock =
  | ParagraphBlock
  | VerseBlock
  | RubricBlock
  | QuotationBlock
  | ListBlock
  | GenealogyBlock
  | LacunaBlock
  | IllustrationBlock
  | ColophonBlock;

export interface BaseBlock {
  id: string;
  type: ManuscriptBlock["type"];
}

export interface ParagraphBlock extends BaseBlock {
  type: "paragraph";
  text: string;
  dropcap?: boolean;
  layer?: TextualLayer;
  anchors?: AnnotationAnchor[];
  additions?: InlineAddition[];
}
export interface VerseBlock extends BaseBlock {
  type: "verse";
  lines: string[];
  refrain?: string;
  anchors?: AnnotationAnchor[];
}
export interface RubricBlock extends BaseBlock {
  type: "rubric";
  text: string;
  sigilRole?: SigilRole;
}
export interface QuotationBlock extends BaseBlock {
  type: "quotation";
  speaker: string;
  text: string;
}
export interface ListBlock extends BaseBlock {
  type: "list";
  ordered: boolean;
  items: Array<{ id: string; text: string; sigilRole: SigilRole }>;
}
export interface GenealogyBlock extends BaseBlock {
  type: "genealogy";
  people: Array<{ name: string; title?: string; uncertain?: boolean }>;
  anchors?: AnnotationAnchor[];
}
export interface LacunaBlock extends BaseBlock {
  type: "lacuna";
  reason: string;
  estimatedLines: number;
  sigilRole: "lacuna";
}
export interface IllustrationBlock extends BaseBlock {
  type: "illustration";
  family: IllustrationFamily;
  caption: string;
  spec: OrnamentSpec;
}
export interface ColophonBlock extends BaseBlock {
  type: "colophon";
  text: string;
  handId: string;
  signature: string;
}

export interface ScribalAnomaly {
  id: string;
  tier: "common" | "occasional" | "rare" | "wonder";
  description: string;
  blockId?: string;
}

export interface OrnamentSpec {
  vessel: Vessel;
  seed: string;
  family: IllustrationFamily;
  palette: string[];
  glyphs: SigilSpec[];
}

export interface PageArtSpec {
  seed: string;
  family: IllustrationFamily;
  density:
    | "austere"
    | "ruled"
    | "ornamented"
    | "illuminated"
    | "overworked"
    | "damaged"
    | "palimpsestic";
  palette: string[];
  backgroundSeed: string;
  borderSeed: string;
  cornerSeed: string;
  glyphSeed: string;
  damageSeed: string;
  opacity: number;
  symmetry: "bilateral" | "radial" | "asymmetric";
  accessibleDescription: string;
}

export type FiligreeScope =
  | "page-frame"
  | "page-corners"
  | "block-frame"
  | "block-corners"
  | "sentence"
  | "word";

export type FiligreeComplexity = "simple" | "ornate" | "flourished";
export type FiligreeMotif =
  | "vine"
  | "knot"
  | "leaf"
  | "star"
  | "wave"
  | "thorn";

export interface FiligreeSpec {
  id: string;
  seed: string;
  scope: FiligreeScope;
  complexity: FiligreeComplexity;
  motif: FiligreeMotif;
  palette: string[];
  logicalWidth: number;
  logicalHeight: number;
  density: number;
  symmetry: "bilateral" | "radial" | "asymmetric";
  targetBlockId?: string;
  textMatch?: string;
  accessibleDescription: string;
}

export interface ChaosProfile {
  textualStability: "stable" | "weathered" | "interpolated" | "fractured";
  rhetoricalDensity: number;
  interpolationFrequency: number;
  witnessDisagreement: number;
  scribalInterference: number;
  symbolicDensity: number;
  visualOrnamentDensity: number;
  damageSeverity: number;
  humorDryness: number;
  narrativeCoherence: number;
}

export interface GeneratedFolio {
  variant: string;
  metadata: FolioMetadata;
  world: FolioWorld;
  blocks: ManuscriptBlock[];
  annotations: AnnotationEntry[];
  hands: HandIdentity[];
  sigils: Record<SigilRole, SigilSpec>;
  pageArt: PageArtSpec;
  filigree: FiligreeSpec[];
  chaos: ChaosProfile;
  anomalies: ScribalAnomaly[];
  warnings: string[];
  trace: string[];
}
