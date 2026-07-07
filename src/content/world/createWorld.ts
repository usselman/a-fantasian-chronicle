import type { Rng } from "../../generation/rng";
import { createPhonology } from "../language";
import {
  actions,
  disputeKinds,
  legalProcedures,
  materials,
  objects,
  socialPressures,
} from "../lexicon/domains";
import {
  createInstitution,
  createManuscript,
  createPerson,
  createPlace,
  createRelic,
} from "../entities/factories";
import type { DisputeEntity, FolioWorld } from "../entities/types";

function createDispute(
  rng: Rng,
  world: Omit<FolioWorld, "activeDispute">,
): DisputeEntity {
  const relic = rng.pick(world.relics);
  const place = rng.pick([world.primaryPlace, ...world.nearbyPlaces]);
  const countA = rng.int(3, 9);
  const countB = countA + rng.pick([-2, -1, 1, 2, 3]);
  const kind = rng.pick(disputeKinds);
  const partyA = world.institutions[0].displayName;
  const partyB = world.institutions[1].displayName;
  if (kind === "count disagreement") {
    return {
      id: "dispute-active",
      kind,
      claimA: `${countA} ${relic.object}s were carried`,
      claimB: `${countB} were charged to the ledger`,
      partyA,
      partyB,
      evidence: `${relic.displayName} and a stained tally`,
      stakes: "the drought tax changes hands",
      procedure: rng.pick(legalProcedures),
      pressure: rng.pick(socialPressures),
    };
  }
  if (kind === "agent disagreement") {
    return {
      id: "dispute-active",
      kind,
      claimA: `${world.narrator.displayName} ${rng.pick(actions)} ${relic.displayName}`,
      claimB: `${world.ruler.displayName} is named in the court copy`,
      partyA,
      partyB,
      evidence: `a scraped name at ${place.displayName}`,
      stakes: "the feast belongs to another house",
      procedure: rng.pick(legalProcedures),
      pressure: rng.pick(socialPressures),
    };
  }
  return {
    id: "dispute-active",
    kind,
    claimA: `${relic.displayName} was ${rng.pick([relic.material, rng.pick(materials)])}`,
    claimB: `the western witness calls it ${rng.pick(materials)}`,
    partyA,
    partyB,
    evidence: `dust from the ${rng.pick(objects)}`,
    stakes: "the ritual cannot be priced",
    procedure: rng.pick(legalProcedures),
    pressure: rng.pick(socialPressures),
  };
}

export function createFolioWorld(seed: string, rng: Rng): FolioWorld {
  const phonology = createPhonology(seed, rng.fork("phonology"));
  const primaryPlace = createPlace(
    rng.fork("place:primary"),
    phonology,
    "place-primary",
  );
  const nearbyPlaces = Array.from({ length: 4 }, (_, index) =>
    createPlace(rng.fork(`place:${index}`), phonology, `place-${index}`),
  );
  const institutions = [primaryPlace, nearbyPlaces[0], nearbyPlaces[1]].map(
    (place, index) =>
      createInstitution(
        rng.fork(`institution:${index}`),
        phonology,
        `institution-${index}`,
        place,
      ),
  );
  const manuscripts = institutions.map((institution, index) =>
    createManuscript(
      rng.fork(`manuscript:${index}`),
      phonology,
      `manuscript-${index}`,
      index === 0 ? primaryPlace : nearbyPlaces[index - 1],
      institution,
    ),
  );
  const scribes = Array.from({ length: 4 }, (_, index) =>
    createPerson(
      rng.fork(`scribe:${index}`),
      phonology,
      `scribe-${index}`,
      "scribe",
      nearbyPlaces[index % nearbyPlaces.length],
    ),
  );
  const base = {
    phonology,
    primaryPlace,
    nearbyPlaces,
    narrator: createPerson(
      rng.fork("person:narrator"),
      phonology,
      "person-narrator",
      "witness",
      primaryPlace,
    ),
    ruler: createPerson(
      rng.fork("person:ruler"),
      phonology,
      "person-ruler",
      "ruler",
      primaryPlace,
    ),
    scribes,
    institutions,
    traditions: institutions,
    manuscripts,
    relics: institutions.map((institution, index) =>
      createRelic(
        rng.fork(`relic:${index}`),
        `relic-${index}`,
        institution,
        phonology,
      ),
    ),
    motifPalette: [
      rng.pick(materials),
      rng.pick(materials),
      rng.pick(objects),
      rng.pick(objects),
    ],
    ritualTerms: Array.from({ length: 3 }, (_, index) =>
      createPerson(
        rng.fork(`term:${index}`),
        phonology,
        `term-${index}`,
        "ordinary",
      ).givenName.toLowerCase(),
    ),
  };
  return { ...base, activeDispute: createDispute(rng.fork("dispute"), base) };
}
