import type { DocumentFamily } from "../../generation/model";
import type {
  InstitutionEntity,
  ManuscriptEntity,
  PersonEntity,
  PlaceEntity,
  RelicEntity,
} from "../entities/types";

export type SemanticTag =
  | "animate"
  | "human"
  | "institution"
  | "place"
  | "artifact"
  | "substance"
  | "resource"
  | "animal"
  | "plant"
  | "abstraction"
  | "event"
  | "portable"
  | "immovable"
  | "edible"
  | "wearable"
  | "burnable"
  | "inscribable"
  | "breakable"
  | "divisible"
  | "measurable"
  | "taxable"
  | "inheritable"
  | "repairable"
  | "concealable"
  | "ritual"
  | "civic"
  | "domestic"
  | "agricultural"
  | "military"
  | "funerary"
  | "mercantile"
  | "sacred"
  | "legal"
  | "textual"
  | "royal";

export type SemanticCapability =
  | "testify"
  | "rule"
  | "decree"
  | "inherit"
  | "carry"
  | "worship"
  | "tax"
  | "measure"
  | "repair"
  | "break"
  | "inscribe"
  | "seal"
  | "ration"
  | "besiege"
  | "process"
  | "bury"
  | "sing"
  | "teach"
  | "accuse"
  | "conceal"
  | "transfer"
  | "interpret";

export type SceneEventType =
  | "accession"
  | "decree"
  | "campaign"
  | "siege"
  | "battle"
  | "procession"
  | "lawsuit"
  | "inheritance"
  | "ritual"
  | "miracle"
  | "teaching"
  | "journey"
  | "lamentation"
  | "vision"
  | "omen"
  | "calendar-duty"
  | "textual-transmission"
  | "burial"
  | "betrayal"
  | "famine"
  | "reform";

export type SceneRelationType =
  | "causes"
  | "prevents"
  | "reveals"
  | "contradicts"
  | "fulfills"
  | "misinterprets"
  | "conceals"
  | "inherits-from"
  | "imitates"
  | "desecrates"
  | "repairs"
  | "exchanges"
  | "witnesses"
  | "remembers"
  | "legitimizes"
  | "threatens"
  | "protects"
  | "owes"
  | "rivals";

export type Certainty = "firm" | "probable" | "disputed" | "concealed";
export type Visibility = "public" | "private" | "hidden" | "annotation-only";

export interface SemanticProfile {
  kind: SemanticTag;
  tags: readonly SemanticTag[];
  capabilities: readonly SemanticCapability[];
  register: "plain" | "legal" | "liturgical" | "royal" | "domestic";
  number: "count" | "mass" | "collective";
  symbolicAssociations: readonly string[];
}

export interface ScenePremise {
  id: string;
  summary: string;
  principalSubjectId: string;
  situation: string;
  stakes: string;
  centralTensionId: string;
  locationId: string;
  temporalCondition: string;
  ideologicalConflict: string;
  unusualDetail: string;
  revelationSeed: string;
  chronicleMode?: "royal-life" | "heroic-battle";
}

export interface SceneParticipant {
  id: string;
  name: string;
  shortName: string;
  role: string;
  source?: PersonEntity;
  profile: SemanticProfile;
  title?: string;
  dynasty?: string;
  realm?: string;
  lifeStage?: string;
  publicVirtue?: string;
  privateWeakness?: string;
  politicalObjective?: string;
  legitimacyClaim?: string;
  ceremonialDetail?: string;
  emotionalNeed?: string;
}

export interface SceneInstitution {
  id: string;
  name: string;
  role: string;
  source: InstitutionEntity;
  pressure: string;
  doctrine: string;
  profile: SemanticProfile;
}

export interface SceneLocation {
  id: string;
  name: string;
  role: string;
  source: PlaceEntity;
  supports: readonly SemanticCapability[];
  terrain: string;
  sensoryDetail: string;
  profile: SemanticProfile;
}

export interface SceneObject {
  id: string;
  name: string;
  baseNoun: string;
  role: string;
  source?: RelicEntity;
  profile: SemanticProfile;
  condition: string;
  origin: string;
}

export interface SceneBelief {
  id: string;
  holderId: string;
  claim: string;
  concept: string;
  drivesEventIds: readonly string[];
  contestedByIds: readonly string[];
}

export interface SceneCustom {
  id: string;
  locationId: string;
  institutionId?: string;
  description: string;
  violation: string;
  associatedObjectId?: string;
}

export interface SceneEvent {
  id: string;
  type: SceneEventType;
  actorId: string;
  action: SemanticCapability;
  patientId?: string;
  objectId?: string;
  locationId: string;
  causeIds: readonly string[];
  consequenceIds: readonly string[];
  visibility: Visibility;
  certainty: Certainty;
  summary: string;
}

export interface SceneRelationship {
  id: string;
  type: SceneRelationType;
  fromId: string;
  toId: string;
  description: string;
}

export interface SceneTension {
  id: string;
  betweenIds: readonly string[];
  kind: string;
  description: string;
  stakes: string;
}

export interface SceneMotif {
  id: string;
  seed: string;
  physical: string;
  social: string;
  metaphor: string;
  scribalEcho: string;
  tags: readonly SemanticTag[];
}

export interface SensoryPalette {
  colors: readonly string[];
  sounds: readonly string[];
  textures: readonly string[];
  smells: readonly string[];
  weather: string;
}

export interface EmotionalArc {
  opening: string;
  turn: string;
  close: string;
  pressure: string;
}

export interface CausalLink {
  id: string;
  fromEventId: string;
  toEventId: string;
  relation: SceneRelationType;
  explanation: string;
}

export interface SceneClaim {
  id: string;
  claimantId: string;
  text: string;
  evidenceObjectId?: string;
  certainty: Certainty;
}

export interface SceneContradiction {
  id: string;
  claimAId: string;
  claimBId: string;
  witnessId?: string;
  description: string;
  annotationUse: string;
}

export interface NarrativeFocus {
  mode:
    | "chronological"
    | "retrospective"
    | "liturgical"
    | "legal"
    | "dialogic"
    | "catalogue"
    | "visionary";
  primaryEventIds: readonly string[];
  supportingEventIds: readonly string[];
  hiddenEventIds: readonly string[];
}

export interface SceneRevelation {
  id: string;
  summary: string;
  revealsId: string;
  visibility: Visibility;
  preferredPlacement: "body" | "annotation" | "colophon";
}

export interface LexicalBindings {
  keyObjectId: string;
  keyLocationId: string;
  keyParticipantId: string;
  keyInstitutionId: string;
  refrain?: string;
  proverb?: string;
  legalFormula?: string;
  transmissionNote: string;
}

export interface FolioScene {
  id: string;
  family: DocumentFamily;
  variantHints: readonly string[];
  premise: ScenePremise;
  participants: readonly SceneParticipant[];
  locations: readonly SceneLocation[];
  objects: readonly SceneObject[];
  institutions: readonly SceneInstitution[];
  beliefs: readonly SceneBelief[];
  customs: readonly SceneCustom[];
  events: readonly SceneEvent[];
  relationships: readonly SceneRelationship[];
  tensions: readonly SceneTension[];
  motifs: readonly SceneMotif[];
  sensoryPalette: SensoryPalette;
  emotionalArc: EmotionalArc;
  causalChain: readonly CausalLink[];
  claims: readonly SceneClaim[];
  contradictions: readonly SceneContradiction[];
  narrativeFocus: NarrativeFocus;
  availableRevelations: readonly SceneRevelation[];
  lexicalBindings: LexicalBindings;
  manuscripts: readonly ManuscriptEntity[];
  rejectedCandidates: readonly string[];
}

export interface SceneValidationResult {
  failures: string[];
  warnings: string[];
}
