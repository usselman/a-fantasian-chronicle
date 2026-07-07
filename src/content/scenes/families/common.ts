import type { Rng } from "../../../generation/rng";
import type { DocumentFamily } from "../../../generation/model";
import type { FolioWorld } from "../../entities/types";
import {
  createSceneInstitutions,
  createSceneLocations,
  createSceneObjects,
  createSceneParticipants,
} from "../inventory";
import { createSceneEvents, createCausalChain } from "../events";
import { createSceneMotifs, createSensoryPalette } from "../motifs";
import {
  createSceneRelationships,
  createSceneTensions,
} from "../relationships";
import type {
  FolioScene,
  NarrativeFocus,
  SceneBelief,
  SceneClaim,
  SceneContradiction,
  SceneCustom,
  ScenePremise,
  SceneRevelation,
} from "../types";

export interface FamilySceneOptions {
  family: DocumentFamily;
  premiseKind: string;
  narrativeMode: NarrativeFocus["mode"];
  concerns: readonly string[];
  requiredChronicleMode?: "royal-life" | "heroic-battle";
  variantHints: readonly string[];
}

function conceptFor(family: DocumentFamily, rng: Rng): string {
  const concepts: Record<DocumentFamily, readonly string[]> = {
    chronicle: ["legitimacy", "succession", "conquest", "public memory"],
    "transmitted-saying": ["witness", "teaching", "hospitality", "transmission"],
    hymn: ["praise", "petition", "fear", "sacred contradiction"],
    lament: ["grief", "exile", "lost households", "public ruin"],
    myth: ["origin", "division", "ritual order", "first debt"],
    prophecy: ["fate", "omen", "deferred fulfillment", "misread signs"],
    law: ["authority", "inheritance", "measure", "custom against decree"],
    hagiography: ["sanctity", "service", "relic custody", "failed expectation"],
    commentary: ["textual authority", "grammar as accusation", "variant reading"],
    epistle: ["obligation", "delayed messenger", "material proof"],
    parable: ["recognition", "reversal", "ambiguous obligation"],
    genealogy: ["descent", "adoption", "namesake confusion", "succession"],
    bestiary: ["omen", "medicine", "field report", "regional custom"],
    dream: ["vision", "fear", "interpretation", "false waking"],
    calendar: ["season", "tax time", "feast order", "local reckoning"],
  };
  return rng.pick(concepts[family]);
}

function buildPremise(
  rng: Rng,
  world: FolioWorld,
  options: FamilySceneOptions,
  ids: {
    principalSubjectId: string;
    locationId: string;
    tensionId: string;
  },
): ScenePremise {
  const concept = conceptFor(options.family, rng);
  const temporal = rng.pick([
    `during ${world.primaryPlace.climate}`,
    "after the third witness failed",
    "before the tax year could close",
    "in a winter of short oil",
    "on the eve of a disputed feast",
  ]);
  const situation = rng.pick([
    `a claim of ${concept} is tested by ${world.activeDispute.evidence}`,
    `${world.institutions[0].displayName} must defend ${world.activeDispute.claimA}`,
    `${world.ruler.shortName} is remembered through ${world.activeDispute.kind}`,
    `a local custom resists ${world.activeDispute.procedure ?? world.primaryPlace.legalCustom}`,
  ]);
  return {
    id: "premise-1",
    principalSubjectId: ids.principalSubjectId,
    summary: `${options.premiseKind}: ${situation} ${temporal}`,
    situation,
    stakes: world.activeDispute.stakes,
    centralTensionId: ids.tensionId,
    locationId: ids.locationId,
    temporalCondition: temporal,
    ideologicalConflict: `${concept} against ${rng.pick(options.concerns)}`,
    unusualDetail: rng.pick([
      world.primaryPlace.danger,
      world.relics[0].valuation,
      world.manuscripts[0].custodyNote,
      world.institutions[0].archiveHabit,
    ]),
    revelationSeed: rng.pick([
      "the hostile witness preserves the useful number",
      "the object entered the text from a later inventory",
      "the public explanation hides a family debt",
      "the cleanest copy is politically least trustworthy",
    ]),
    chronicleMode: options.requiredChronicleMode,
  };
}

export function createCommonFamilyScene(
  seed: string,
  rng: Rng,
  world: FolioWorld,
  options: FamilySceneOptions,
): FolioScene {
  const participants = createSceneParticipants(
    rng.fork("participants"),
    options.family,
    world,
  );
  const institutions = createSceneInstitutions(world);
  const locations = createSceneLocations(rng.fork("locations"), world);
  const objects = createSceneObjects(rng.fork("objects"), world);
  const motifs = createSceneMotifs(rng.fork("motifs"), world);
  const protagonist = participants[0];
  const secondary = participants[1];
  const location = locations[0];
  const requiredObjectCapability =
    options.family === "calendar"
      ? "measure"
      : options.family === "hymn"
        ? "worship"
        : options.family === "law"
          ? "testify"
          : "carry";
  const object =
    objects.find((candidate) =>
      candidate.profile.capabilities.includes(requiredObjectCapability),
    ) ?? objects[0];
  const stakes = rng.pick([
    world.activeDispute.stakes,
    institutions[0].pressure,
    `whether ${object.name} can stand as public evidence`,
  ]);
  const events = createSceneEvents(rng.fork("events"), {
    family: options.family,
    protagonist,
    secondary,
    location,
    object,
    cause: world.activeDispute.pressure ?? institutions[0].pressure,
    stakes,
    chronicleMode: options.requiredChronicleMode,
  });
  const causalChain = createCausalChain(events);
  const relationships = createSceneRelationships(
    rng.fork("relationships"),
    participants,
    institutions,
  );
  const tensions = createSceneTensions(participants, institutions, stakes);
  const premise = buildPremise(rng.fork("premise"), world, options, {
    principalSubjectId: protagonist.id,
    locationId: location.id,
    tensionId: tensions[0].id,
  });
  const beliefs: SceneBelief[] = [
    {
      id: "belief-1",
      holderId: institutions[0].id,
      claim: `${institutions[0].name} teaches that ${premise.ideologicalConflict}`,
      concept: conceptFor(options.family, rng.fork("belief")),
      drivesEventIds: [events[0].id],
      contestedByIds: [institutions[1]?.id ?? secondary.id],
    },
  ];
  const customs: SceneCustom[] = [
    {
      id: "custom-1",
      locationId: location.id,
      institutionId: institutions[0].id,
      description: world.primaryPlace.legalCustom,
      violation: rng.pick([
        "performed after sunset",
        "claimed by the wrong house",
        "counted before the witness arrived",
        "copied from a hostile exemplar",
      ]),
      associatedObjectId: object.id,
    },
  ];
  const claims: SceneClaim[] = [
    {
      id: "claim-a",
      claimantId: institutions[0].id,
      text: world.activeDispute.claimA,
      evidenceObjectId: object.id,
      certainty: "probable",
    },
    {
      id: "claim-b",
      claimantId: institutions[1]?.id ?? secondary.id,
      text: world.activeDispute.claimB,
      evidenceObjectId: object.id,
      certainty: "disputed",
    },
  ];
  const contradictions: SceneContradiction[] = [
    {
      id: "contradiction-1",
      claimAId: "claim-a",
      claimBId: "claim-b",
      witnessId: secondary.id,
      description: `${claims[0].text} is preserved beside ${claims[1].text}`,
      annotationUse: rng.pick([
        "alternate witness reverses the actor",
        "later hand changes the number",
        "court copy preserves the politically useful form",
      ]),
    },
  ];
  const availableRevelations: SceneRevelation[] = [
    {
      id: "revelation-1",
      summary: premise.revelationSeed,
      revealsId: contradictions[0].id,
      visibility: "annotation-only",
      preferredPlacement: "annotation",
    },
    {
      id: "revelation-2",
      summary: `${object.name} mattered because ${object.origin}`,
      revealsId: object.id,
      visibility: "public",
      preferredPlacement: "body",
    },
  ];
  return {
    id: `scene-${seed}-${options.family}`,
    family: options.family,
    variantHints: options.variantHints,
    premise,
    participants,
    locations,
    objects,
    institutions,
    beliefs,
    customs,
    events,
    relationships,
    tensions,
    motifs,
    sensoryPalette: createSensoryPalette(rng.fork("sensory"), motifs),
    emotionalArc: {
      opening: rng.pick(["confidence", "hunger", "praise", "unease"]),
      turn: rng.pick(["reversal", "recognition", "accusation", "silence"]),
      close: rng.pick(["disputed peace", "unresolved witness", "petition", "judgment"]),
      pressure: stakes,
    },
    causalChain,
    claims,
    contradictions,
    narrativeFocus: {
      mode: options.narrativeMode,
      primaryEventIds: events.slice(0, 2).map((event) => event.id),
      supportingEventIds: events.slice(2, 3).map((event) => event.id),
      hiddenEventIds: events
        .filter((event) => event.visibility !== "public")
        .map((event) => event.id),
    },
    availableRevelations,
    lexicalBindings: {
      keyObjectId: object.id,
      keyLocationId: location.id,
      keyParticipantId: protagonist.id,
      keyInstitutionId: institutions[0].id,
      refrain: `${motifs[0].physical} answers ${motifs[0].social}`,
      proverb: `What is sealed for mercy returns as debt`,
      legalFormula: `when ${customs[0].description}, let ${object.baseNoun} answer first`,
      transmissionNote: `${world.manuscripts[0].displayName} preserves ${contradictions[0].annotationUse}`,
    },
    manuscripts: world.manuscripts,
    rejectedCandidates: [
      `rejected ungrounded image: ${rng.pick(["administrative horse", "green silence", "taxing a shadow"])}.`,
    ],
  };
}
