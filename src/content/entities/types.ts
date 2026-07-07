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
  | "orchard"
  | "market"
  | "watch"
  | "island"
  | "pasture"
  | "bridge"
  | "hermitage"
  | "quarry";
export type InstitutionKind =
  | "archive"
  | "school"
  | "covenant"
  | "cloister"
  | "court"
  | "shrine-keepers"
  | "hospital"
  | "guild"
  | "tax office"
  | "widows' house"
  | "scriptorium"
  | "procession order";
export type ManuscriptForm =
  | "codex"
  | "lectionary"
  | "fragments"
  | "register"
  | "palimpsest"
  | "homiliary"
  | "chronicle"
  | "roll"
  | "court book"
  | "oath book"
  | "cartulary"
  | "calendar"
  | "glossary";

export type ManuscriptWitnessProfile =
  | "luxury"
  | "kitchen"
  | "hostile"
  | "damaged"
  | "archive"
  | "pilgrim"
  | "court"
  | "school"
  | "funerary";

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
  household?: string;
  obligation?: string;
  rememberedFor?: string;
}

export interface PlaceEntity {
  id: string;
  root: string;
  displayName: string;
  kind: PlaceKind;
  demonym: string;
  adjective: string;
  materialMotifs: readonly string[];
  climate: string;
  features: readonly string[];
  legalCustom: string;
  danger: string;
  tradeGoods: readonly string[];
}

export interface InstitutionEntity {
  id: string;
  displayName: string;
  kind: InstitutionKind;
  placeId: string;
  doctrineMotifs: readonly string[];
  rivalId?: string;
  obligation: string;
  pressure: string;
  archiveHabit: string;
}

export interface ManuscriptEntity {
  id: string;
  displayName: string;
  form: ManuscriptForm;
  originPlaceId: string;
  institutionId: string;
  materialDescription: string;
  witnessProfile: ManuscriptWitnessProfile;
  exemplarLineage: readonly string[];
  damageTags: readonly string[];
  custodyNote: string;
}

export interface RelicEntity {
  id: string;
  displayName: string;
  object: string;
  material: string;
  custodianId: string;
  provenance: string;
  ritualUse: string;
  valuation: string;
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
  procedure?: string;
  pressure?: string;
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
