import type { Rng } from "../../generation/rng";
import type {
  SceneInstitution,
  SceneParticipant,
  SceneRelationship,
  SceneTension,
} from "./types";

export function createSceneRelationships(
  rng: Rng,
  participants: readonly SceneParticipant[],
  institutions: readonly SceneInstitution[],
): readonly SceneRelationship[] {
  const protagonist = participants[0];
  const witness = participants[1];
  const rival = participants[2] ?? witness;
  const firstInstitution = institutions[0];
  const secondInstitution = institutions[1] ?? firstInstitution;
  return [
    {
      id: "rel-protagonist-witness",
      type: rng.pick(["protects", "threatens", "owes", "rivals"]),
      fromId: protagonist.id,
      toId: witness.id,
      description: `${protagonist.name} ${rng.pick(["needs", "fears", "owes", "uses"])} ${witness.name}`,
    },
    {
      id: "rel-institution-rivalry",
      type: "rivals",
      fromId: firstInstitution.id,
      toId: secondInstitution.id,
      description: `${firstInstitution.name} and ${secondInstitution.name} preserve rival accounts`,
    },
    {
      id: "rel-rival-memory",
      type: rng.pick(["remembers", "contradicts", "misinterprets"]),
      fromId: rival.id,
      toId: protagonist.id,
      description: `${rival.name} keeps a version of ${protagonist.shortName} that cannot be fully trusted`,
    },
  ];
}

export function createSceneTensions(
  participants: readonly SceneParticipant[],
  institutions: readonly SceneInstitution[],
  stakes: string,
): readonly SceneTension[] {
  return [
    {
      id: "tension-central",
      betweenIds: [participants[0].id, institutions[0].id],
      kind: "public authority against preserved witness",
      description: `royal authority requires public obedience, while ${institutions[0].name} preserves the inconvenient witness`,
      stakes,
    },
    {
      id: "tension-secondary",
      betweenIds: [institutions[0].id, institutions[1]?.id ?? participants[1].id],
      kind: "rival custody",
      description: "two custodians need the same evidence to mean different things",
      stakes,
    },
  ];
}
