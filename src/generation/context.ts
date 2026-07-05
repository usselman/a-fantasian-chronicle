import { world, families, illustrationFamilies } from "../content/canon/world";
import type { DocumentFamily, FolioMetadata } from "./model";
import type { Rng } from "./rng";

export function createContext(
  seed: string,
  rng: Rng,
  forcedFamily?: DocumentFamily,
): FolioMetadata {
  const family = forcedFamily ?? rng.pick(families);
  const place = rng.chance(0.45)
    ? rng.pick(world.monasteries)
    : rng.pick(world.cities);
  const focus = rng.pick([
    ...world.relics,
    ...world.people,
    ...world.objects,
    ...world.disputes,
  ]);
  return {
    seed,
    family,
    manuscript: rng.pick(world.manuscripts),
    era: rng.pick(world.eras),
    date: `regnal year ${rng.int(2, 41)}, ${rng.pick(["Month of First Dust", "Cistern Week", "Fast of Green Ink", "After the Date Harvest"])}`,
    region: rng.pick(world.regions),
    place,
    tradition: rng.pick(world.traditions),
    narrator: rng.pick(world.people),
    scribe: rng.pick(world.scribes),
    audience: rng.pick(world.audiences),
    focus,
    condition: rng.pick([
      "smoked at the upper edge",
      "water-blistered near the gutter",
      "trimmed by a careless binder",
      "patched with paler vellum",
    ]),
    reliability: rng.pick([
      "copied from a hostile witness",
      "approved by two sleepy readers",
      "marked doubtful in green",
      "preserved by the kitchen copy",
    ]),
    illustrationFamily: rng.pick(illustrationFamilies),
    scribalTemperament: rng.pick([
      "hungry",
      "severe",
      "fond of exact taxes",
      "irritated by cold ink",
      "devotional but suspicious",
    ]),
    title: "",
    folioNumber: `${rng.int(4, 388)}${rng.chance(0.5) ? "r" : "v"}`,
  };
}
