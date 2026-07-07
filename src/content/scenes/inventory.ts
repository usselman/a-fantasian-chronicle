import type { Rng } from "../../generation/rng";
import type { DocumentFamily } from "../../generation/model";
import type { FolioWorld } from "../entities/types";
import {
  animalBases,
  architectural,
  materials,
  measures,
  objects,
  plantBases,
  poeticImages,
  socialPressures,
} from "../lexicon/domains";
import type {
  SceneInstitution,
  SceneLocation,
  SceneObject,
  SceneParticipant,
  SemanticCapability,
  SemanticProfile,
  SemanticTag,
} from "./types";

function profile(
  kind: SemanticTag,
  tags: readonly SemanticTag[],
  capabilities: readonly SemanticCapability[],
  register: SemanticProfile["register"],
  number: SemanticProfile["number"],
  symbolicAssociations: readonly string[],
): SemanticProfile {
  return { kind, tags: [kind, ...tags], capabilities, register, number, symbolicAssociations };
}

const humanCapabilities: SemanticCapability[] = [
  "testify",
  "carry",
  "worship",
  "measure",
  "repair",
  "inscribe",
  "bury",
  "sing",
  "teach",
  "accuse",
  "conceal",
  "interpret",
];

export function createSceneParticipants(
  rng: Rng,
  family: DocumentFamily,
  world: FolioWorld,
): readonly SceneParticipant[] {
  const rulerCapabilities: SemanticCapability[] = [
    ...humanCapabilities,
    "rule",
    "decree",
    "inherit",
    "tax",
    "transfer",
    "besiege",
  ];
  const protagonist = {
    id: "participant-ruler",
    name: world.ruler.displayName,
    shortName: world.ruler.shortName,
    role: family === "chronicle" ? "sovereign subject" : "ruler",
    source: world.ruler,
    profile: profile(
      "human",
      ["animate", "royal", "legal"],
      rulerCapabilities,
      "royal",
      "count",
      ["legitimacy", "succession", "public memory"],
    ),
    title: world.ruler.office ?? "sovereign",
    dynasty: world.ruler.lineageName,
    realm: world.primaryPlace.demonym,
    lifeStage: rng.pick([
      "newly crowned",
      "late in reign",
      "unsteady in succession",
      "campaigning in winter",
      "near burial",
    ]),
    publicVirtue: rng.pick([
      "severity in judgment",
      "patience before witnesses",
      "refusal to sell inherited law",
      "mercy during hunger",
      "courage under bad omens",
    ]),
    privateWeakness: rng.pick([
      "fear of the rightful heir",
      "hunger for clean chronicles",
      "dependence on flattering notaries",
      "dread of open gates",
      "anger when corrected",
    ]),
    politicalObjective: rng.pick([
      "secure succession",
      "close a disputed tax year",
      "recover a border shrine",
      "bind rival houses under one measure",
      "turn military loss into divine approval",
    ]),
    legitimacyClaim: rng.pick([
      "burial beside the old rulers",
      "descent through the left-hand branch",
      "a coronation silence interpreted as consent",
      "custody of a relic too poor to counterfeit",
      "victory witnessed by hostile scribes",
    ]),
    ceremonialDetail: rng.pick([
      "a sleeve stiff with salt",
      "one ungloved hand on the oath bowl",
      "a crown repaired with visible copper",
      "boots whitened by river dust",
      "a signet worn on a chain rather than a finger",
    ]),
  } satisfies SceneParticipant;
  const narrator = {
    id: "participant-narrator",
    name: world.narrator.displayName,
    shortName: world.narrator.shortName,
    role: rng.pick(["witness", "petitioner", "teacher", "mourner"]),
    source: world.narrator,
    profile: profile(
      "human",
      ["animate", "legal"],
      humanCapabilities,
      "plain",
      "count",
      ["witness", "hunger", "memory"],
    ),
    emotionalNeed: rng.pick(["to be believed", "to keep a debt visible", "to grieve without permission"]),
  } satisfies SceneParticipant;
  const scribeParticipants = world.scribes.slice(0, 3).map((scribe, index) => ({
    id: `participant-scribe-${index}`,
    name: scribe.displayName,
    shortName: scribe.shortName,
    role: rng.pick(["copyist", "hostile witness", "student", "messenger"]),
    source: scribe,
    profile: profile(
      "human",
      ["animate", "textual", "legal"],
      humanCapabilities,
      "legal",
      "count",
      ["copying", "correction", "transmission"],
    ),
  })) satisfies SceneParticipant[];
  return [protagonist, narrator, ...scribeParticipants];
}

export function createSceneInstitutions(
  world: FolioWorld,
): readonly SceneInstitution[] {
  return world.institutions.map((institution, index) => ({
    id: `scene-institution-${index}`,
    name: institution.displayName,
    role: index === 0 ? "primary custodian" : "rival custodian",
    source: institution,
    pressure: institution.pressure,
    doctrine: institution.doctrineMotifs.join(", "),
    profile: profile(
      "institution",
      ["legal", "civic", "textual"],
      ["testify", "tax", "measure", "teach", "accuse", "interpret"],
      "legal",
      "collective",
      institution.doctrineMotifs,
    ),
  }));
}

export function createSceneLocations(
  rng: Rng,
  world: FolioWorld,
): readonly SceneLocation[] {
  return [world.primaryPlace, ...world.nearbyPlaces].map((place, index) => ({
    id: `scene-location-${index}`,
    name: place.displayName,
    role: index === 0 ? "principal location" : rng.pick(["witness place", "rival place", "road place"]),
    source: place,
    supports: [
      "process",
      "measure",
      "testify",
      ...(index === 0 ||
      place.kind === "fortress" ||
      place.kind === "city" ||
      place.kind === "harbor" ||
      place.kind === "watch" ||
      place.kind === "bridge" ||
      place.kind === "monastery" ||
      place.kind === "village"
        ? (["besiege"] as SemanticCapability[])
        : []),
      ...(place.kind === "monastery" || place.kind === "shrine"
        ? (["worship", "bury"] as SemanticCapability[])
        : []),
    ],
    terrain: rng.pick([
      place.climate,
      rng.pick(architectural),
      "salt road",
      "orchard slope",
      "harbor mud",
      "limestone stair",
    ]),
    sensoryDetail: rng.pick(poeticImages),
    profile: profile(
      "place",
      ["immovable", "civic", "legal"],
      ["process", "measure", "testify"],
      "plain",
      "count",
      place.materialMotifs,
    ),
  }));
}

function objectCapabilities(name: string): SemanticCapability[] {
  const caps: SemanticCapability[] = ["carry", "conceal", "transfer"];
  if (/lamp|oil|grain|bread|salt|fish|date|water|ration/.test(name))
    caps.push("ration", "tax", "measure");
  if (/seal|tablet|ledger|tally|pen|stone|tile|book|cord|matrix/.test(name))
    caps.push("inscribe", "seal", "testify");
  if (/cord|weight|measure|bowl|chain|ledger|tally/.test(name))
    caps.push("measure", "tax");
  if (/lamp|seal|bowl|case|tile|stone|chain|matrix|knife|cup/.test(name))
    caps.push("break", "repair");
  if (/relic|censer|cross|lamp|oath|veil|banner/.test(name))
    caps.push("worship", "process");
  return [...new Set(caps)];
}

function objectTags(name: string): SemanticTag[] {
  const tags: SemanticTag[] = ["artifact", "portable"];
  if (/lamp|censer|relic|cross|oath|veil|banner/.test(name)) tags.push("ritual", "sacred");
  if (/ledger|tally|seal|cord|weight|tax|tablet|pen|quire/.test(name)) tags.push("legal", "textual");
  if (/bread|grain|salt|fish|date|oil|water/.test(name)) tags.push("resource", "edible", "measurable");
  if (/wool|linen|veil|cloth|sleeve|banner/.test(name)) tags.push("wearable", "divisible");
  if (/tile|funeral|bone|reliquary/.test(name)) tags.push("funerary");
  if (/knife|standard|banner|chain/.test(name)) tags.push("military");
  return [...new Set(tags)];
}

export function createSceneObjects(
  rng: Rng,
  world: FolioWorld,
): readonly SceneObject[] {
  const relicObjects = world.relics.map((relic, index) => ({
    id: `scene-object-relic-${index}`,
    name: relic.displayName,
    baseNoun: relic.object,
    role: index === 0 ? "consequential object" : "alternate evidence",
    source: relic,
    profile: profile(
      "artifact",
      [...objectTags(relic.object), "ritual", "sacred"],
      [...objectCapabilities(relic.object), "worship", "process"],
      "liturgical",
      "count",
      [relic.material, relic.valuation, relic.ritualUse],
    ),
    condition: relic.valuation,
    origin: relic.provenance,
  }));
  const generated = Array.from({ length: 8 }, (_, index) => {
    const noun =
      index === 0
        ? rng.pick(["market weight", "measuring cord", "tally", "grain scoop", "tax bowl"])
        : rng.pick(objects);
    const material = rng.pick(materials);
    return {
      id: `scene-object-${index}`,
      name: `${material} ${noun}`,
      baseNoun: noun,
      role: rng.pick(["evidence", "pledge", "ritual instrument", "household witness", "payment"]),
      profile: profile(
        "artifact",
        objectTags(noun),
        objectCapabilities(noun),
        rng.pick(["plain", "legal", "liturgical"]),
        "count",
        [material, rng.pick(measures), rng.pick(socialPressures)],
      ),
      condition: rng.pick(["fractured", "smoke-darkened", "salt-paled", "newly repaired", "unpriced"]),
      origin: rng.pick(["from a hostile cover", "from a widow's chest", "from the lower court", "from a road inventory"]),
    } satisfies SceneObject;
  });
  const creatures = Array.from({ length: 2 }, (_, index) => ({
    id: `scene-creature-${index}`,
    name: `${rng.pick(world.motifPalette)} ${rng.pick(animalBases)}`,
    baseNoun: rng.pick(animalBases),
    role: "omen creature",
    profile: profile(
      "animal",
      ["animate", "portable"],
      ["testify", "conceal", "interpret"],
      "plain",
      "count",
      ["omen", rng.pick(plantBases)],
    ),
    condition: "unreliable as evidence",
    origin: "from a field report",
  })) satisfies SceneObject[];
  return [...relicObjects, ...generated, ...creatures];
}
