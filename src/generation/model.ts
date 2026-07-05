export type DocumentFamily =
  | 'chronicle'
  | 'transmitted-saying'
  | 'hymn'
  | 'lament'
  | 'myth'
  | 'prophecy'
  | 'law'
  | 'hagiography'
  | 'commentary'
  | 'epistle'
  | 'parable'
  | 'genealogy'
  | 'bestiary'
  | 'dream'
  | 'calendar';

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
  title: string;
  folioNumber: string;
}

export type IllustrationFamily =
  | 'icon'
  | 'ruler'
  | 'beast'
  | 'botanical'
  | 'city'
  | 'wheel'
  | 'chart'
  | 'seal'
  | 'initial'
  | 'creature'
  | 'object'
  | 'mosaic';

export type ManuscriptBlock =
  | ParagraphBlock
  | VerseBlock
  | RubricBlock
  | QuotationBlock
  | ListBlock
  | GenealogyBlock
  | GlossBlock
  | LacunaBlock
  | IllustrationBlock;

export interface BaseBlock {
  id: string;
  type: ManuscriptBlock['type'];
}

export interface ParagraphBlock extends BaseBlock {
  type: 'paragraph';
  text: string;
  dropcap?: boolean;
}
export interface VerseBlock extends BaseBlock {
  type: 'verse';
  lines: string[];
  refrain?: string;
}
export interface RubricBlock extends BaseBlock {
  type: 'rubric';
  text: string;
}
export interface QuotationBlock extends BaseBlock {
  type: 'quotation';
  speaker: string;
  text: string;
}
export interface ListBlock extends BaseBlock {
  type: 'list';
  ordered: boolean;
  items: string[];
}
export interface GenealogyBlock extends BaseBlock {
  type: 'genealogy';
  people: string[];
  note?: string;
}
export interface GlossBlock extends BaseBlock {
  type: 'gloss';
  text: string;
  hand: 'first' | 'later' | 'dissenting';
}
export interface LacunaBlock extends BaseBlock {
  type: 'lacuna';
  reason: string;
  estimatedLines: number;
}
export interface IllustrationBlock extends BaseBlock {
  type: 'illustration';
  family: IllustrationFamily;
  caption: string;
  spec: OrnamentSpec;
}

export interface ScribalAnomaly {
  id: string;
  tier: 'common' | 'occasional' | 'rare' | 'wonder';
  description: string;
  blockId?: string;
}

export interface OrnamentSpec {
  seed: string;
  family: IllustrationFamily;
  palette: string[];
  glyphs: string[];
}

export interface GeneratedFolio {
  metadata: FolioMetadata;
  blocks: ManuscriptBlock[];
  anomalies: ScribalAnomaly[];
  warnings: string[];
  trace: string[];
}
