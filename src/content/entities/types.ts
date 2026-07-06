import type { PhonologyProfile } from "../language";

export type PlaceKind =
  | "city"
  | "monastery"
  | "shrine"
  | "harbor"
  | "ford"
  | "village"
  | "fortress"
  | "necropolis"
  | "orchard";
export type InstitutionKind =
  "archive" | "school" | "covenant" | "cloister" | "court" | "shrine-keepers";
export type ManuscriptForm =
  | "codex"
  | "lectionary"
  | "fragments"
  | "register"
  | "palimpsest"
  | "homiliary"
  | "chronicle";

export interface PersonEntity {
  id: string;
  givenName: string;
  lineageName?: string;
  epithet?: string;
  office?: string;
  regnalNumber?: number;
  displayName: string;
  shortName: string;
  traits: readonly string[];
}

export interface PlaceEntity {
  id: string;
  root: string;
  displayName: string;
  kind: PlaceKind;
  demonym: string;
  adjective: string;
  materialMotifs: readonly string[];
}

export interface InstitutionEntity {
  id: string;
  displayName: string;
  kind: InstitutionKind;
  placeId: string;
  doctrineMotifs: readonly string[];
  rivalId?: string;
}

export interface ManuscriptEntity {
  id: string;
  displayName: string;
  form: ManuscriptForm;
  originPlaceId: string;
  institutionId: string;
  materialDescription: string;
  witnessProfile: "luxury" | "kitchen" | "hostile" | "damaged" | "archive";
}

export interface RelicEntity {
  id: string;
  displayName: string;
  object: string;
  material: string;
  custodianId: string;
}

export interface DisputeEntity {
  id: string;
  kind: string;
  claimA: string;
  claimB: string;
  partyA: string;
  partyB: string;
  evidence: string;
  stakes: string;
}

export interface FolioWorld {
  phonology: PhonologyProfile;
  primaryPlace: PlaceEntity;
  nearbyPlaces: readonly PlaceEntity[];
  narrator: PersonEntity;
  ruler: PersonEntity;
  scribes: readonly PersonEntity[];
  institutions: readonly InstitutionEntity[];
  traditions: readonly InstitutionEntity[];
  manuscripts: readonly ManuscriptEntity[];
  relics: readonly RelicEntity[];
  activeDispute: DisputeEntity;
  motifPalette: readonly string[];
  ritualTerms: readonly string[];
}
