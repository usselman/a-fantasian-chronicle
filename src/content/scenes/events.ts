import type { Rng } from "../../generation/rng";
import type { DocumentFamily } from "../../generation/model";
import type {
  CausalLink,
  FolioScene,
  SceneEvent,
  SceneLocation,
  SceneObject,
  SceneParticipant,
  SceneRelationType,
  SemanticCapability,
} from "./types";

interface EventSeed {
  family: DocumentFamily;
  protagonist: SceneParticipant;
  secondary: SceneParticipant;
  location: SceneLocation;
  object: SceneObject;
  cause: string;
  stakes: string;
  chronicleMode?: "royal-life" | "heroic-battle";
}

function event(
  id: string,
  type: SceneEvent["type"],
  actor: SceneParticipant,
  action: SemanticCapability,
  location: SceneLocation,
  summary: string,
  extra: Partial<SceneEvent> = {},
): SceneEvent {
  return {
    id,
    type,
    actorId: actor.id,
    action,
    locationId: location.id,
    causeIds: [],
    consequenceIds: [],
    visibility: "public",
    certainty: "firm",
    summary,
    ...extra,
  };
}

export function createSceneEvents(rng: Rng, seed: EventSeed): readonly SceneEvent[] {
  const { protagonist, secondary, location, object, family } = seed;
  if (family === "chronicle" && seed.chronicleMode === "heroic-battle") {
    return [
      event(
        "event-1",
        "campaign",
        protagonist,
        "decree",
        location,
        `${protagonist.name} summoned companies after ${seed.cause}`,
        { patientId: secondary.id },
      ),
      event(
        "event-2",
        "siege",
        protagonist,
        "besiege",
        location,
        `${protagonist.shortName} pressed the campaign through ${location.terrain}`,
        {
          causeIds: ["event-1"],
          objectId: object.id,
          certainty: rng.pick(["firm", "disputed"]),
        },
      ),
      event(
        "event-3",
        "battle",
        secondary,
        "conceal",
        location,
        `${secondary.name} concealed ${object.name}, turning the field report against the victor`,
        {
          causeIds: ["event-2"],
          objectId: object.id,
          visibility: "hidden",
          certainty: "disputed",
        },
      ),
      event(
        "event-4",
        "textual-transmission",
        protagonist,
        "interpret",
        location,
        `later copies call the cost ${seed.stakes}`,
        {
          causeIds: ["event-3"],
          visibility: "annotation-only",
          certainty: "probable",
        },
      ),
    ];
  }
  if (family === "chronicle") {
    return [
      event(
        "event-1",
        "accession",
        protagonist,
        "inherit",
        location,
        `${protagonist.name} received rule under ${protagonist.legitimacyClaim}`,
        { patientId: secondary.id },
      ),
      event(
        "event-2",
        "decree",
        protagonist,
        "decree",
        location,
        `${protagonist.shortName} imposed a public measure after ${seed.cause}`,
        { causeIds: ["event-1"], objectId: object.id },
      ),
      event(
        "event-3",
        "famine",
        secondary,
        "accuse",
        location,
        `${secondary.name} accused the decree after ${object.name} became a sign of hunger`,
        {
          causeIds: ["event-2"],
          objectId: object.id,
          certainty: "disputed",
        },
      ),
      event(
        "event-4",
        "burial",
        protagonist,
        "bury",
        location,
        `the legacy of ${protagonist.shortName} was judged through ${seed.stakes}`,
        {
          causeIds: ["event-3"],
          visibility: "annotation-only",
          certainty: "probable",
        },
      ),
    ];
  }
  const familyType: Record<DocumentFamily, SceneEvent["type"]> = {
    chronicle: "decree",
    "transmitted-saying": "teaching",
    hymn: "ritual",
    lament: "lamentation",
    myth: "ritual",
    prophecy: "omen",
    law: "lawsuit",
    hagiography: "miracle",
    commentary: "textual-transmission",
    epistle: "journey",
    parable: "teaching",
    genealogy: "inheritance",
    bestiary: "omen",
    dream: "vision",
    calendar: "calendar-duty",
  };
  return [
    event(
      "event-1",
      familyType[family],
      protagonist,
      family === "law" ? "accuse" : family === "hymn" ? "sing" : "testify",
      location,
      `${protagonist.name} faces ${seed.cause} at ${location.name}`,
      { objectId: object.id },
    ),
    event(
      "event-2",
      familyType[family],
      secondary,
      family === "calendar" ? "measure" : family === "hymn" ? "worship" : "interpret",
      location,
      `${secondary.name} answers through ${object.name}`,
      {
        causeIds: ["event-1"],
        objectId: object.id,
        certainty: rng.pick(["firm", "probable", "disputed"]),
      },
    ),
    event(
      "event-3",
      "textual-transmission",
      protagonist,
      "conceal",
      location,
      `a later witness preserves another account of ${object.name}`,
      {
        causeIds: ["event-2"],
        objectId: object.id,
        visibility: "annotation-only",
        certainty: "disputed",
      },
    ),
  ];
}

export function createCausalChain(
  events: readonly SceneEvent[],
): readonly CausalLink[] {
  return events
    .filter((eventItem) => eventItem.causeIds.length > 0)
    .flatMap((eventItem) =>
      eventItem.causeIds.map((causeId, index) => ({
        id: `cause-${eventItem.id}-${index}`,
        fromEventId: causeId,
        toEventId: eventItem.id,
        relation: "causes" as SceneRelationType,
        explanation: `${causeId} makes ${eventItem.id} intelligible`,
      })),
    );
}

export function primaryEvents(scene: FolioScene): readonly SceneEvent[] {
  return scene.narrativeFocus.primaryEventIds
    .map((id) => scene.events.find((eventItem) => eventItem.id === id))
    .filter((eventItem): eventItem is SceneEvent => Boolean(eventItem));
}
