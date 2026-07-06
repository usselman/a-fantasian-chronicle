import type { Rng } from "../../generation/rng";
import type {
  FolioWorld,
  PersonEntity,
  PlaceEntity,
  RelicEntity,
} from "../entities/types";
import {
  actions,
  article,
  architectural,
  joinList,
  materials,
  objects,
  possessive,
} from "../lexicon/domains";

export interface DiscourseState {
  seen: Set<string>;
}

export function createDiscourse(): DiscourseState {
  return { seen: new Set() };
}

export function personRef(
  person: PersonEntity,
  state: DiscourseState,
  rng: Rng,
): string {
  if (!state.seen.has(person.id)) {
    state.seen.add(person.id);
    return person.displayName;
  }
  return rng.pick([
    person.shortName,
    person.office ? `the ${person.office}` : "that witness",
    person.epithet ?? person.shortName,
  ]);
}

export function placeRef(
  place: PlaceEntity,
  state: DiscourseState,
  rng: Rng,
): string {
  if (!state.seen.has(place.id)) {
    state.seen.add(place.id);
    return place.displayName;
  }
  return rng.pick([
    place.displayName,
    `the ${place.kind}`,
    `the ${place.adjective} place`,
  ]);
}

export function relicPhrase(relic: RelicEntity, rng: Rng): string {
  return rng.pick([
    relic.displayName,
    `the ${relic.material} ${relic.object}`,
    article(`${relic.material} ${relic.object}`),
  ]);
}

export function materialObject(rng: Rng, world: FolioWorld): string {
  const material = rng.pick([...world.motifPalette, ...materials]);
  const object = rng.pick(objects);
  return rng.pick([
    `${rng.pick(["soot-bitten", "rain-dulled", "seven-scored", "widow's", "unpriced"])} ${material} ${object}`,
    `${object} bound in ${material}`,
    `${world.primaryPlace.adjective} ${object}`,
    `${rng.int(2, 12)} ${material} marks on the ${object}`,
  ]);
}

export function sentence(rng: Rng, clauses: readonly string[]): string {
  const form = rng.pick(["plain", "semicolon", "fronted", "fragment"]);
  const clean = clauses.map((clause) => clause.trim()).filter(Boolean);
  if (form === "semicolon" && clean.length > 1)
    return `${clean[0]}; ${clean.slice(1).join(", ")}.`;
  if (form === "fronted" && clean.length > 1)
    return `${clean[1][0].toUpperCase()}${clean[1].slice(1)}, ${clean[0]}.`;
  if (form === "fragment") return `${clean.join("; ")}.`;
  return `${clean.join(", and ")}.`;
}

export function eventClause(
  rng: Rng,
  world: FolioWorld,
  state: DiscourseState,
): string {
  const actor = personRef(
    rng.pick([world.narrator, world.ruler, ...world.scribes]),
    state,
    rng,
  );
  const action = rng.pick(actions);
  const object = rng.pick([
    relicPhrase(rng.pick(world.relics), rng),
    materialObject(rng, world),
    world.activeDispute.evidence,
  ]);
  const place = placeRef(
    rng.pick([world.primaryPlace, ...world.nearbyPlaces]),
    state,
    rng,
  );
  return `${actor} ${action} ${object} at ${place}`;
}

export function witnessDispute(rng: Rng, world: FolioWorld): string {
  const dispute = world.activeDispute;
  return rng.pick([
    `${dispute.partyA} preserves that ${dispute.claimA}, while ${dispute.partyB} answers that ${dispute.claimB}`,
    `One witness names ${dispute.evidence}; another names only the debt, because ${dispute.stakes}`,
    `The dispute matters because ${dispute.stakes}: ${dispute.partyA} wants ${dispute.claimA}, ${dispute.partyB} wants ${dispute.claimB}`,
  ]);
}

export function ritualTerm(rng: Rng, world: FolioWorld): string {
  return rng.pick(world.ritualTerms);
}

export function colophonText(rng: Rng, world: FolioWorld): string {
  const source = rng.pick(world.manuscripts);
  const condition = rng.pick([
    "cold ink",
    "thin soup",
    "a cracked reed pen",
    "salt damp",
    "a noisy gate",
    "unpaid lamp oil",
  ]);
  const custody = rng.pick([
    `The lower margin names ${world.institutions[0].displayName}, but the fold mark belongs to ${world.institutions[1].displayName}.`,
    `A later owner added no title, only ${world.activeDispute.evidence} and a pressure mark from a dry thumb.`,
    `The witness was stored with ${world.manuscripts[1].materialDescription}, which explains the dark gutter and not the argument.`,
    `No reader is asked to trust the copyist beyond the ink that survived, the ruling hand, and the small stain beside the final line.`,
  ]);
  const closingMark = `The final hand leaves ${rng.pick(world.motifPalette)} at the edge as witness to the copy.`;
  return `${rng.pick([
    `Compared at ${world.primaryPlace.displayName} against ${source.displayName}; the doubtful line was left standing because ${condition} would not improve it.`,
    `This leaf was finished after the ${rng.pick(architectural)} bell, with ${materialObject(rng, world)} beside the copyist and no agreement on ${world.activeDispute.evidence}.`,
    `Whoever alters the ${world.activeDispute.kind} should first pay for the ${rng.pick(objects)} and then answer the hand that saw it.`,
    `The exemplar failed near ${possessive(world.scribes[0].shortName)} signature; ${joinList(world.motifPalette)} remained clear.`,
  ])} ${custody} ${closingMark}`;
}
