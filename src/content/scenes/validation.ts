import type { DocumentFamily } from "../../generation/model";
import {
  canEventUseObject,
  canParticipantAct,
  locationSupports,
} from "./constraints";
import type { FolioScene, SceneValidationResult } from "./types";

function hasId(scene: FolioScene, id: string): boolean {
  return [
    ...scene.participants,
    ...scene.locations,
    ...scene.objects,
    ...scene.institutions,
    ...scene.events,
    ...scene.tensions,
    ...scene.claims,
    ...scene.contradictions,
  ].some((item) => item.id === id);
}

export function validateScene(scene: FolioScene): SceneValidationResult {
  const failures: string[] = [];
  const warnings: string[] = [];
  if (scene.participants.length < 2)
    failures.push(`${scene.id}: scene needs at least two participants`);
  if (scene.objects.length < 3)
    failures.push(`${scene.id}: scene needs semantic object inventory`);
  if (scene.events.length < 2)
    failures.push(`${scene.id}: scene needs event chain`);
  if (!hasId(scene, scene.premise.principalSubjectId))
    failures.push(`${scene.id}: missing premise subject`);
  if (!hasId(scene, scene.premise.locationId))
    failures.push(`${scene.id}: missing premise location`);
  if (!scene.tensions.some((tension) => tension.id === scene.premise.centralTensionId))
    failures.push(`${scene.id}: central tension is not represented`);
  for (const event of scene.events) {
    const actor = scene.participants.find((p) => p.id === event.actorId);
    const object = event.objectId
      ? scene.objects.find((candidate) => candidate.id === event.objectId)
      : undefined;
    const location = scene.locations.find((candidate) => candidate.id === event.locationId);
    if (!actor) failures.push(`${scene.id}: event ${event.id} missing actor`);
    else if (!canParticipantAct(event.action, actor))
      failures.push(`${scene.id}: ${actor.name} cannot ${event.action}`);
    const objectBoundActions = [
      "carry",
      "seal",
      "ration",
      "measure",
      "repair",
      "break",
      "inscribe",
      "tax",
      "worship",
      "process",
      "conceal",
      "transfer",
    ];
    if (
      object &&
      objectBoundActions.includes(event.action) &&
      !canEventUseObject(event.action, object)
    )
      failures.push(`${scene.id}: ${object.name} cannot be used for ${event.action}`);
    if (!location) failures.push(`${scene.id}: event ${event.id} missing location`);
    else if (
      (event.action === "besiege" || event.action === "process") &&
      !locationSupports(event.action, location)
    )
      failures.push(`${scene.id}: ${location.name} does not support ${event.action}`);
    for (const causeId of event.causeIds)
      if (!scene.events.some((candidate) => candidate.id === causeId))
        failures.push(`${scene.id}: orphan cause ${causeId}`);
  }
  for (const link of scene.causalChain) {
    if (!scene.events.some((event) => event.id === link.fromEventId))
      failures.push(`${scene.id}: causal link from missing event`);
    if (!scene.events.some((event) => event.id === link.toEventId))
      failures.push(`${scene.id}: causal link to missing event`);
  }
  for (const contradiction of scene.contradictions) {
    if (!scene.claims.some((claim) => claim.id === contradiction.claimAId))
      failures.push(`${scene.id}: contradiction missing claim A`);
    if (!scene.claims.some((claim) => claim.id === contradiction.claimBId))
      failures.push(`${scene.id}: contradiction missing claim B`);
  }
  if (
    scene.family === "chronicle" &&
    scene.premise.chronicleMode !== "royal-life" &&
    scene.premise.chronicleMode !== "heroic-battle"
  )
    failures.push(`${scene.id}: chronicle lacks royal-life or heroic-battle mode`);
  if (scene.family === "chronicle") {
    const subject = scene.participants.find(
      (participant) => participant.id === scene.premise.principalSubjectId,
    );
    if (!subject?.profile.tags.includes("royal"))
      failures.push(`${scene.id}: chronicle subject is not royal/heroic`);
    if (
      scene.premise.chronicleMode === "heroic-battle" &&
      !scene.events.some((event) => event.type === "battle" || event.type === "siege")
    )
      failures.push(`${scene.id}: battle chronicle lacks military event`);
    if (
      scene.premise.chronicleMode === "royal-life" &&
      !scene.events.some((event) =>
        ["accession", "decree", "reform", "burial"].includes(event.type),
      )
    )
      failures.push(`${scene.id}: royal chronicle lacks reign event`);
  }
  if (scene.availableRevelations.every((revelation) => revelation.visibility !== "annotation-only"))
    warnings.push(`${scene.id}: no annotation-only revelation`);
  return { failures, warnings };
}

export function familyRequiresChronicleScope(family: DocumentFamily): boolean {
  return family === "chronicle";
}
