import type { Rng } from "../../generation/rng";
import {
  architectural,
  climates,
  materials,
  objects,
  offices,
} from "../lexicon/domains";
import {
  deriveAdjective,
  deriveCollective,
  makeRoot,
  type PhonologyProfile,
} from "../language";
import type {
  InstitutionEntity,
  InstitutionKind,
  ManuscriptEntity,
  ManuscriptForm,
  PersonEntity,
  PlaceEntity,
  PlaceKind,
  RelicEntity,
} from "./types";

const placeKinds: PlaceKind[] = [
  "city",
  "monastery",
  "shrine",
  "harbor",
  "ford",
  "village",
  "fortress",
  "necropolis",
  "orchard",
];
const institutionKinds: InstitutionKind[] = [
  "archive",
  "school",
  "covenant",
  "cloister",
  "court",
  "shrine-keepers",
];
const manuscriptForms: ManuscriptForm[] = [
  "codex",
  "lectionary",
  "fragments",
  "register",
  "palimpsest",
  "homiliary",
  "chronicle",
];

function pluralObject(object: string): string {
  if (object === "fig knife") return "fig knives";
  if (object === "tally") return "tallies";
  if (object.endsWith("s")) return object;
  if (object.endsWith("y")) return `${object.slice(0, -1)}ies`;
  return `${object}s`;
}

export function createPlace(
  rng: Rng,
  profile: PhonologyProfile,
  id: string,
  forcedKind?: PlaceKind,
): PlaceEntity {
  const root = makeRoot(rng, profile, "place");
  const kind = forcedKind ?? rng.pick(placeKinds);
  const adjective = deriveAdjective(root, profile, rng);
  const demonym = deriveCollective(root, profile, rng);
  const descriptor = rng.pick(architectural);
  const displayName = rng.pick([
    root,
    `${root} ${kind === "monastery" ? "Cloister" : kind === "harbor" ? "Harbor" : kind === "ford" ? "Ford" : "Gate"}`,
    `${root}-on-the-${rng.pick(["Salt", "Rain", "Reed", "Ash"])}`,
    `${kind === "monastery" ? "House" : kind === "shrine" ? "Shrine" : "Old"} of ${root}`,
    `${root} beneath the ${descriptor}`,
  ]);
  return {
    id,
    root,
    displayName,
    kind,
    demonym,
    adjective,
    materialMotifs: [
      rng.pick(materials),
      rng.pick(objects),
      rng.pick(climates),
    ],
  };
}

export function createPerson(
  rng: Rng,
  profile: PhonologyProfile,
  id: string,
  role: "ruler" | "scribe" | "saint" | "witness" | "ordinary",
  origin?: PlaceEntity,
): PersonEntity {
  const givenName = makeRoot(rng, profile, "person");
  const lineageName = rng.chance(role === "ruler" ? 0.72 : 0.32)
    ? makeRoot(rng, profile, "dynasty")
    : undefined;
  const office =
    role === "ruler"
      ? rng.pick(["emperor", "regent", "child-ruler", "queen", "stair-lord"])
      : role === "scribe"
        ? rng.pick(["copyist", "rubricator", "green-hand", "ink keeper"])
        : rng.chance(0.55)
          ? rng.pick(offices)
          : undefined;
  const regnalNumber =
    role === "ruler" && rng.chance(0.62) ? rng.int(2, 9) : undefined;
  const epithet = rng.chance(role === "ordinary" ? 0.28 : 0.68)
    ? rng.pick([
        "the Cold-Handed",
        "Who Counted Backward",
        "of the Reed Tax",
        "the Unmeasured",
        "of the Blue Thumb",
        "the Gate-Sleeper",
        "the Soot-Bitten",
      ])
    : undefined;
  const core = [
    office ? office[0].toUpperCase() + office.slice(1) : undefined,
    givenName,
    regnalNumber ? roman(regnalNumber) : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const tail =
    lineageName && rng.chance(0.7)
      ? ` of House ${lineageName}`
      : origin && rng.chance(0.5)
        ? ` of ${origin.displayName}`
        : epithet
          ? ` ${epithet}`
          : "";
  return {
    id,
    givenName,
    lineageName,
    epithet,
    office,
    regnalNumber,
    displayName: `${core}${tail}`,
    shortName: givenName,
    traits: [
      rng.pick([
        "severe",
        "forgetful",
        "hungry",
        "litigious",
        "devotional",
        "suspicious",
      ]),
      rng.pick(materials),
    ],
  };
}

export function createInstitution(
  rng: Rng,
  profile: PhonologyProfile,
  id: string,
  place: PlaceEntity,
): InstitutionEntity {
  const kind = rng.pick(institutionKinds);
  const root = makeRoot(rng, profile, "ritual");
  const motif = rng.pick([
    "lamp-counting",
    "salt witness",
    "gate measure",
    "red ink",
    "date tithe",
    "cistern descent",
  ]);
  const displayName = rng.pick([
    `${place.adjective} ${kind}`,
    `${deriveCollective(root, profile, rng)} ${kind}`,
    `${motif} ${kind}`,
    `Keepers of the ${rng.pick(objects)}`,
  ]);
  return {
    id,
    displayName,
    kind,
    placeId: place.id,
    doctrineMotifs: [motif, rng.pick(materials)],
  };
}

export function createManuscript(
  rng: Rng,
  profile: PhonologyProfile,
  id: string,
  place: PlaceEntity,
  institution: InstitutionEntity,
): ManuscriptEntity {
  const form = rng.pick(manuscriptForms);
  const root = makeRoot(rng, profile, "ritual");
  const material = `${rng.pick(["smoked", "salt-bitten", "blue-ruled", "patched", "thin"])} ${rng.pick(materials)} ${rng.pick(["vellum", "leaves", "quire", "skin"])}`;
  const displayName = rng.pick([
    `Codex of ${place.displayName}`,
    `${place.adjective} ${form}`,
    `${root} ${form}`,
    `Leaves from ${institution.displayName}`,
    `Book of the ${rng.int(3, 12)} ${pluralObject(rng.pick(objects))}`,
  ]);
  return {
    id,
    displayName,
    form,
    originPlaceId: place.id,
    institutionId: institution.id,
    materialDescription: material,
    witnessProfile: rng.pick([
      "luxury",
      "kitchen",
      "hostile",
      "damaged",
      "archive",
    ]),
  };
}

export function createRelic(
  rng: Rng,
  id: string,
  custodian: InstitutionEntity,
): RelicEntity {
  const material = rng.pick(materials);
  const object = rng.pick(objects);
  return {
    id,
    object,
    material,
    custodianId: custodian.id,
    displayName: `${rng.pick(["split", "soot-bitten", "widow's", "blue-glass", "seven-hooked"])} ${material} ${object}`,
  };
}

function roman(value: number): string {
  return (
    ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][value - 1] ??
    String(value)
  );
}
