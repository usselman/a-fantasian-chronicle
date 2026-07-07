import type { Rng } from "../../generation/rng";
import type {
  FolioScene,
  SceneLocation,
  SceneObject,
  SceneParticipant,
  SemanticCapability,
  SemanticTag,
} from "./types";

export interface ObjectQuery {
  tags?: readonly SemanticTag[];
  anyTags?: readonly SemanticTag[];
  compatibleWith?: SemanticCapability;
  excludeIds?: readonly string[];
}

export interface ParticipantQuery {
  tags?: readonly SemanticTag[];
  canPerform?: SemanticCapability;
  excludeIds?: readonly string[];
}

export interface LocationQuery {
  tags?: readonly SemanticTag[];
  supports?: readonly SemanticCapability[];
  excludeIds?: readonly string[];
}

function hasAll<T>(values: readonly T[], required = [] as readonly T[]): boolean {
  return required.every((value) => values.includes(value));
}

function hasAny<T>(values: readonly T[], required = [] as readonly T[]): boolean {
  return required.length === 0 || required.some((value) => values.includes(value));
}

export function objectMatches(object: SceneObject, query: ObjectQuery): boolean {
  if (query.excludeIds?.includes(object.id)) return false;
  if (!hasAll(object.profile.tags, query.tags)) return false;
  if (!hasAny(object.profile.tags, query.anyTags)) return false;
  if (
    query.compatibleWith &&
    !object.profile.capabilities.includes(query.compatibleWith)
  )
    return false;
  return true;
}

export function participantMatches(
  participant: SceneParticipant,
  query: ParticipantQuery,
): boolean {
  if (query.excludeIds?.includes(participant.id)) return false;
  if (!hasAll(participant.profile.tags, query.tags)) return false;
  if (
    query.canPerform &&
    !participant.profile.capabilities.includes(query.canPerform)
  )
    return false;
  return true;
}

export function locationMatches(
  location: SceneLocation,
  query: LocationQuery,
): boolean {
  if (query.excludeIds?.includes(location.id)) return false;
  if (!hasAll(location.profile.tags, query.tags)) return false;
  if (!hasAll(location.supports, query.supports)) return false;
  return true;
}

export function pickObject(
  rng: Rng,
  scene: FolioScene,
  query: ObjectQuery,
): SceneObject {
  const candidates = scene.objects.filter((object) =>
    objectMatches(object, query),
  );
  return rng.pick(candidates.length > 0 ? candidates : scene.objects);
}

export function pickParticipant(
  rng: Rng,
  scene: FolioScene,
  query: ParticipantQuery,
): SceneParticipant {
  const candidates = scene.participants.filter((participant) =>
    participantMatches(participant, query),
  );
  return rng.pick(candidates.length > 0 ? candidates : scene.participants);
}

export function pickLocation(
  rng: Rng,
  scene: FolioScene,
  query: LocationQuery,
): SceneLocation {
  const candidates = scene.locations.filter((location) =>
    locationMatches(location, query),
  );
  return rng.pick(candidates.length > 0 ? candidates : scene.locations);
}

export function canEventUseObject(
  action: SemanticCapability,
  object: SceneObject,
): boolean {
  return object.profile.capabilities.includes(action);
}

export function canParticipantAct(
  action: SemanticCapability,
  participant: SceneParticipant,
): boolean {
  return participant.profile.capabilities.includes(action);
}

export function locationSupports(
  action: SemanticCapability,
  location: SceneLocation,
): boolean {
  return location.supports.includes(action);
}
