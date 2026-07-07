import type { Rng } from "../../generation/rng";
import {
  architectural,
  climates,
  conditions,
  institutionalMotifs,
  institutionalPressures,
  legalProcedures,
  manuscriptProfiles,
  materials,
  measures,
  objects,
  offices,
  poeticImages,
  scribalPhenomena,
  socialPressures,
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
  ManuscriptWitnessProfile,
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
  "market",
  "watch",
  "island",
  "pasture",
  "bridge",
  "hermitage",
  "quarry",
];
const institutionKinds: InstitutionKind[] = [
  "archive",
  "school",
  "covenant",
  "cloister",
  "court",
  "shrine-keepers",
  "hospital",
  "guild",
  "tax office",
  "widows' house",
  "scriptorium",
  "procession order",
];
const manuscriptForms: ManuscriptForm[] = [
  "codex",
  "lectionary",
  "fragments",
  "register",
  "palimpsest",
  "homiliary",
  "chronicle",
  "roll",
  "court book",
  "oath book",
  "cartulary",
  "calendar",
  "glossary",
];

function pluralObject(object: string): string {
  if (object === "fig knife") return "fig knives";
  if (object === "tally") return "tallies";
  if (object.endsWith("s")) return object;
  if (object.endsWith("y")) return `${object.slice(0, -1)}ies`;
  return `${object}s`;
}

function upperFirst(value: string): string {
  return `${value[0]?.toUpperCase() ?? ""}${value.slice(1)}`;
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
  const climate = rng.pick(climates);
  const secondaryFeature = rng.pick(architectural);
  const marketTerm = makeRoot(rng.fork("market"), profile, "market");
  const borderTerm = makeRoot(rng.fork("border"), profile, "border");
  const displayName = rng.pick([
    root,
    `${root} ${
      kind === "monastery"
        ? "Cloister"
        : kind === "harbor"
          ? "Harbor"
          : kind === "ford"
            ? "Ford"
            : kind === "market"
              ? "Market"
              : kind === "bridge"
                ? "Bridge"
                : "Gate"
    }`,
    `${root}-on-the-${rng.pick(["Salt", "Rain", "Reed", "Ash"])}`,
    `${kind === "monastery" ? "House" : kind === "shrine" ? "Shrine" : kind === "hermitage" ? "Cell" : "Old"} of ${root}`,
    `${root} beneath the ${descriptor}`,
    `${root} of the ${borderTerm} ${rng.pick(["road", "ford", "watch", "stone"])}`,
    `${marketTerm} beside ${root}`,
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
      climate,
      rng.pick(measures),
    ],
    climate,
    features: [descriptor, secondaryFeature, rng.pick(architectural)],
    legalCustom: rng.pick(legalProcedures),
    danger: rng.pick([
      "salt damp eats the lower doors",
      "raiders watch the moonless road",
      "winter floods move the boundary stones",
      "the harbor chain is raised without warning",
      "old graves collapse under the orchard wall",
      "market weights change hands after dusk",
      "fevers gather where the cistern roof is cracked",
      "judges avoid the gate during tax week",
    ]),
    tradeGoods: [
      rng.pick(materials),
      rng.pick(objects),
      rng.pick(["dates", "oil", "fish", "wool", "salt cakes", "lamp wicks"]),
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
  const householdName = makeRoot(rng.fork("household"), profile, "household");
  const office =
    role === "ruler"
      ? rng.pick([
          "emperor",
          "regent",
          "child-ruler",
          "queen",
          "stair-lord",
          "co-ruler",
          "purple-born heir",
          "march lord",
          "tribute queen",
          "guardian of the bridge",
        ])
      : role === "scribe"
        ? rng.pick([
            "copyist",
            "rubricator",
            "green-hand",
            "ink keeper",
            "quire counter",
            "collator",
            "exemplar borrower",
            "margin reader",
          ])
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
        "Who Paid in Salt",
        "of the Unlit Lamp",
        "the Boundary Walker",
        "of the Wet Sleeve",
        "Who Remembered the Wrong Count",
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
        "patient with ledgers",
        "afraid of oaths",
        "fond of border tales",
        "careful with lamps",
      ]),
      rng.pick(materials),
    ],
    household: rng.pick([
      `House ${householdName}`,
      `${origin?.adjective ?? householdName} hearth`,
      `the ${householdName} widow-branch`,
      `the kitchen kin of ${householdName}`,
    ]),
    obligation: rng.pick([
      rng.pick(measures),
      rng.pick(socialPressures),
      `a debt secured by ${rng.pick(objects)}`,
      `a yearly service at the ${rng.pick(architectural)}`,
    ]),
    rememberedFor: rng.pick([
      rng.pick(poeticImages),
      `refusing to alter ${rng.pick(scribalPhenomena)}`,
      `counting ${rng.int(3, 12)} lamps when the court expected ${rng.int(3, 12)}`,
      `bringing ${rng.pick(objects)} through rain without witnesses`,
    ]),
  };
}

export function createInstitution(
  rng: Rng,
  profile: PhonologyProfile,
  id: string,
  place: PlaceEntity,
): InstitutionEntity {
  const kind = rng.pick(institutionKinds);
  const root = makeRoot(rng, profile, "institution");
  const doctrineTerm = makeRoot(rng.fork("law"), profile, "law");
  const motif = rng.pick(institutionalMotifs);
  const displayName = upperFirst(rng.pick([
    `${place.adjective} ${kind}`,
    `${deriveCollective(root, profile, rng)} ${kind}`,
    `${motif} ${kind}`,
    `Keepers of the ${rng.pick(objects)}`,
    `${doctrineTerm} ${kind}`,
    `${place.demonym} readers of ${root}`,
  ]));
  return {
    id,
    displayName,
    kind,
    placeId: place.id,
    doctrineMotifs: [motif, rng.pick(materials), doctrineTerm],
    obligation: rng.pick([
      rng.pick(measures),
      `maintenance of the ${rng.pick(architectural)}`,
      `daily bread for ${rng.pick(["widows", "novices", "pilgrims", "hostages"])}`,
      `custody of ${rng.pick(objects)}`,
    ]),
    pressure: rng.pick(institutionalPressures),
    archiveHabit: rng.pick([
      `keeps ${rng.pick(scribalPhenomena)} as evidence`,
      `binds hostile copies with ${rng.pick(materials)}`,
      `marks doubtful names in ${rng.pick(["green", "red", "thin black", "dry brown"])} ink`,
      `stores oaths beside ${rng.pick(objects)}`,
      `copies court judgments after the kitchen accounts`,
    ]),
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
  const root = makeRoot(rng, profile, "manuscript");
  const scribalTerm = makeRoot(rng.fork("scribal"), profile, "scribal");
  const material = `${rng.pick(["smoked", "salt-bitten", "blue-ruled", "patched", "thin"])} ${rng.pick(materials)} ${rng.pick(["vellum", "leaves", "quire", "skin"])}`;
  const displayName = upperFirst(rng.pick([
    `Codex of ${place.displayName}`,
    `${place.adjective} ${form}`,
    `${root} ${form}`,
    `Leaves from ${institution.displayName}`,
    `Book of the ${rng.int(3, 12)} ${pluralObject(rng.pick(objects))}`,
    `${scribalTerm} ${form} of ${place.displayName}`,
    `${form[0].toUpperCase()}${form.slice(1)} of ${institution.doctrineMotifs[0]}`,
  ]));
  const witnessProfile = rng.pick(
    manuscriptProfiles,
  ) as ManuscriptWitnessProfile;
  return {
    id,
    displayName,
    form,
    originPlaceId: place.id,
    institutionId: institution.id,
    materialDescription: material,
    witnessProfile,
    exemplarLineage: [
      rng.pick([
        `copied from ${place.adjective} leaves`,
        `taken from a hostile ${institution.kind}`,
        `compared against a road copy`,
        `rescued from a kitchen cover`,
      ]),
      rng.pick([
        `corrected after ${rng.pick(scribalPhenomena)}`,
        `collated under ${rng.pick(conditions)}`,
        `lent during ${rng.pick(measures)}`,
        `rebound by ${rng.pick(offices)}`,
      ]),
    ],
    damageTags: [
      rng.pick(conditions),
      rng.pick(scribalPhenomena),
      rng.pick([
        "oil shadow in the lower margin",
        "wax crumbs in the fold",
        "missing first quire",
        "rubric split by damp",
      ]),
    ],
    custodyNote: rng.pick([
      `${institution.displayName} claims it was never pledged`,
      `the fold remembers ${rng.pick(socialPressures)}`,
      `a court tag names ${place.displayName} but the hand is ${place.adjective}`,
      `the old cover was reused from ${rng.pick(objects)}`,
      `its quire count changes after the feast list`,
    ]),
  };
}

export function createRelic(
  rng: Rng,
  id: string,
  custodian: InstitutionEntity,
  profile: PhonologyProfile,
): RelicEntity {
  const material = rng.pick(materials);
  const object = rng.pick(objects);
  const relicTerm = makeRoot(rng.fork("relic"), profile, "relic");
  return {
    id,
    object,
    material,
    custodianId: custodian.id,
    displayName: `${rng.pick(["split", "soot-bitten", "widow's", "blue-glass", "seven-hooked"])} ${material} ${object}`,
    provenance: rng.pick([
      `brought from a closed ${rng.pick(architectural)}`,
      `redeemed after ${rng.pick(measures)}`,
      `found beneath ${rng.pick(conditions)}`,
      `named in the ${relicTerm} inventory`,
      `kept by ${custodian.displayName} after a failed oath`,
    ]),
    ritualUse: rng.pick([
      `touched to the ${rng.pick(objects)} before testimony`,
      `carried around the ${rng.pick(architectural)} during drought`,
      `shown only when ${rng.pick(legalProcedures)}`,
      `washed with ${rng.pick(materials)} after the third bell`,
      `hidden from children until the feast lamps are counted`,
    ]),
    valuation: rng.pick([
      `priced as ${rng.pick(measures)}`,
      `too poor for court and too loved for sale`,
      `worth less than its lawsuit`,
      `accepted as pledge only by ${custodian.displayName}`,
      `recorded once as ${rng.pick(materials)} and once as debt`,
    ]),
  };
}

function roman(value: number): string {
  return (
    ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][value - 1] ??
    String(value)
  );
}
