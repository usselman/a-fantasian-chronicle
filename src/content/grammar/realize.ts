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
  conditions,
  joinList,
  legalProcedures,
  materials,
  measures,
  objects,
  poeticImages,
  possessive,
  scribalPhenomena,
  socialPressures,
} from "../lexicon/domains";
import type {
  SceneEvent,
  SceneMotif,
  SceneObject,
  SceneParticipant,
} from "../scenes/types";

export interface DiscourseState {
  seen: Set<string>;
  recentOpenings: string[];
  recentNouns: string[];
  recentVerbs: string[];
  recentStructures: string[];
}

export function createDiscourse(): DiscourseState {
  return {
    seen: new Set(),
    recentOpenings: [],
    recentNouns: [],
    recentVerbs: [],
    recentStructures: [],
  };
}

function remember(list: string[], value: string): void {
  list.push(value);
  if (list.length > 6) list.shift();
}

export function personRef(
  person: PersonEntity,
  state: DiscourseState,
  rng: Rng,
): string {
  if (!state.seen.has(person.id)) {
    state.seen.add(person.id);
    remember(state.recentNouns, person.displayName);
    return person.displayName;
  }
  return rng.pick([
    person.shortName,
    person.office ? `the ${person.office}` : "that witness",
    person.epithet ?? person.shortName,
  ]);
}

export function sceneParticipantRef(
  participant: SceneParticipant,
  state: DiscourseState,
  rng: Rng,
): string {
  if (!state.seen.has(participant.id)) {
    state.seen.add(participant.id);
    remember(state.recentNouns, participant.name);
    return participant.name;
  }
  return rng.pick([
    participant.shortName,
    participant.title ? `the ${participant.title}` : participant.role,
    participant.role,
  ]);
}

export function sceneObjectRef(
  object: SceneObject,
  state: DiscourseState,
  rng: Rng,
): string {
  if (!state.seen.has(object.id)) {
    state.seen.add(object.id);
    remember(state.recentNouns, object.baseNoun);
    return object.name;
  }
  return rng.pick([
    `the ${object.baseNoun}`,
    `the ${object.condition} ${object.baseNoun}`,
    object.role,
  ]);
}

export function realizeCausation(
  rng: Rng,
  cause: SceneEvent,
  effect: SceneEvent,
): string {
  return rng.pick([
    `Because ${cause.summary}, ${effect.summary}`,
    `${cause.summary}; from this, ${effect.summary}`,
    `Once ${cause.summary}, ${effect.summary}`,
    `${effect.summary}, not by chance but because ${cause.summary}`,
  ]);
}

export function realizeTestimony(
  rng: Rng,
  witness: SceneParticipant,
  claim: string,
): string {
  return rng.pick([
    `${witness.name} preserves that ${claim}`,
    `The ${witness.role} gives the harder reading: ${claim}`,
    `In the witness column, ${witness.shortName} keeps only this: ${claim}`,
  ]);
}

export function realizeMotifTurn(
  rng: Rng,
  motif: SceneMotif,
  object: SceneObject,
): string {
  return rng.pick([
    `${motif.physical} appears first as ${object.name}, then as ${motif.social}, and finally as ${motif.metaphor}`,
    `The page changes ${motif.physical} into ${motif.social}; the scribe echoes it as ${motif.scribalEcho}`,
    `${object.name} gives the motif matter, but ${motif.metaphor} gives it judgment`,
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
    `the ${place.kind} with the ${rng.pick(place.features)}`,
    `${place.displayName}, where ${place.legalCustom}`,
  ]);
}

export function relicPhrase(relic: RelicEntity, rng: Rng): string {
  return rng.pick([
    relic.displayName,
    `the ${relic.material} ${relic.object}`,
    article(`${relic.material} ${relic.object}`),
    `${relic.displayName}, ${relic.provenance}`,
    `${relic.object} ${relic.valuation}`,
  ]);
}

export function materialObject(rng: Rng, world: FolioWorld): string {
  const material = rng.pick([...world.motifPalette, ...materials]);
  const object = rng.pick(objects);
  return rng.pick([
    `${rng.pick(["soot-bitten", "rain-dulled", "seven-scored", "widow's", "unpriced", "court-sealed", "salt-crusted", "green-corrected"])} ${material} ${object}`,
    `${object} bound in ${material}`,
    `${world.primaryPlace.adjective} ${object}`,
    `${rng.int(2, 12)} ${material} marks on the ${object}`,
    `${object} pledged for ${rng.pick(measures)}`,
    `${rng.pick(world.primaryPlace.tradeGoods)} hidden beneath the ${object}`,
    `${object} remembered for ${rng.pick(poeticImages)}`,
  ]);
}

export function placeTexture(place: PlaceEntity, rng: Rng): string {
  return rng.pick([
    `${place.displayName} keeps ${place.legalCustom}`,
    `${place.demonym} elders trade in ${joinList(place.tradeGoods)}`,
    `the ${rng.pick(place.features)} of ${place.displayName} faces the ${place.climate}`,
    `${place.displayName} is feared because ${place.danger}`,
  ]);
}

export function institutionalPressure(
  rng: Rng,
  world: FolioWorld,
): string {
  const institution = rng.pick(world.institutions);
  return rng.pick([
    `${institution.displayName} ${institution.pressure}`,
    `${institution.displayName} owes ${institution.obligation}`,
    `${institution.displayName} ${institution.archiveHabit}`,
    `${institution.displayName} teaches ${joinList(institution.doctrineMotifs)}`,
  ]);
}

export function manuscriptWitness(rng: Rng, world: FolioWorld): string {
  const manuscript = rng.pick(world.manuscripts);
  return rng.pick([
    `${manuscript.displayName} is a ${manuscript.witnessProfile} witness, ${manuscript.custodyNote}`,
    `${manuscript.displayName} descends through ${joinList(manuscript.exemplarLineage)}`,
    `${manuscript.displayName} carries ${joinList(manuscript.damageTags)}`,
    `${manuscript.form} evidence from ${manuscript.displayName} is accepted only after ${rng.pick(legalProcedures)}`,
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
    rng.pick(world.manuscripts).custodyNote,
    rng.pick(world.relics).ritualUse,
  ]);
  const place = placeRef(
    rng.pick([world.primaryPlace, ...world.nearbyPlaces]),
    state,
    rng,
  );
  return rng.pick([
    `${actor} ${action} ${object} at ${place}`,
    `${actor} ${action} ${object} after ${world.activeDispute.procedure ?? rng.pick(legalProcedures)} at ${place}`,
    `${actor} ${action} ${object} while ${rng.pick(socialPressures)} at ${place}`,
  ]);
}

export function witnessDispute(rng: Rng, world: FolioWorld): string {
  const dispute = world.activeDispute;
  return rng.pick([
    `${dispute.partyA} preserves that ${dispute.claimA}, while ${dispute.partyB} answers that ${dispute.claimB}`,
    `One witness names ${dispute.evidence}; another names only the debt, because ${dispute.stakes}`,
    `The dispute matters because ${dispute.stakes}: ${dispute.partyA} wants ${dispute.claimA}, ${dispute.partyB} wants ${dispute.claimB}`,
    `${dispute.partyA} demands ${dispute.procedure ?? rng.pick(legalProcedures)}, but ${dispute.partyB} points to ${dispute.evidence}`,
    `${dispute.pressure ?? rng.pick(socialPressures)} makes the ${dispute.kind} harder to price`,
    `${manuscriptWitness(rng, world)}; for that reason ${dispute.claimA} and ${dispute.claimB} survive together`,
  ]);
}

export function ritualTerm(rng: Rng, world: FolioWorld): string {
  return rng.pick(world.ritualTerms);
}

export function colophonText(rng: Rng, world: FolioWorld): string {
  const source = rng.pick(world.manuscripts);
  const condition = rng.pick([
    "cold ink",
    "a cracked reed pen",
    "salt damp",
    "unpaid lamp oil",
    rng.pick(conditions),
    rng.pick(scribalPhenomena),
  ]);
  const custody = rng.pick([
    `The lower margin names ${world.institutions[0].displayName}; the fold mark names ${world.institutions[1].displayName}.`,
    `A later owner added only ${world.activeDispute.evidence}.`,
    `The witness was stored with ${world.manuscripts[1].materialDescription}.`,
    `${manuscriptWitness(rng, world)}.`,
    `${institutionalPressure(rng, world)}.`,
  ]);
  const closingMark = `The final hand leaves ${rng.pick(world.motifPalette)} at the edge as witness to the copy.`;
  return `${rng.pick([
    `Compared at ${world.primaryPlace.displayName} against ${source.displayName}; the doubtful line was left standing because ${condition} would not improve it.`,
    `This leaf was finished after the ${rng.pick(architectural)} bell, with no agreement on ${world.activeDispute.evidence}.`,
    `Whoever alters the ${world.activeDispute.kind} should first pay for the ${rng.pick(objects)} and then answer the hand that saw it.`,
    `The exemplar failed near ${possessive(world.scribes[0].shortName)} signature; ${joinList(world.motifPalette)} remained clear.`,
    `${source.displayName} was collated under ${condition}; ${source.custodyNote}.`,
    `The copyist accepted ${world.activeDispute.procedure ?? rng.pick(legalProcedures)} but rejected the clean margin as too convenient.`,
    `After ${world.activeDispute.pressure ?? rng.pick(socialPressures)}, the final ruling was copied from the damaged witness.`,
  ])} ${custody} ${closingMark}`;
}
