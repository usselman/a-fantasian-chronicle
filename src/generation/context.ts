import { families, illustrationFamilies } from "../content/canon/world";
import { createFolioWorld } from "../content/world/createWorld";
import type { DocumentFamily, FolioMetadata } from "./model";
import type { Rng } from "./rng";

export function createContext(
  seed: string,
  rng: Rng,
  forcedFamily?: DocumentFamily,
): { metadata: FolioMetadata; world: ReturnType<typeof createFolioWorld> } {
  // Consume the same draw even when the reader changes the form.
  const defaultFamily = rng.pick(families);
  const family = forcedFamily ?? defaultFamily;
  const folioWorld = createFolioWorld(seed, rng.fork("world"));
  const manuscript = folioWorld.manuscripts[0];
  const scribe = folioWorld.scribes[0];
  const metadata: FolioMetadata = {
    seed,
    family,
    manuscript: manuscript.displayName,
    era: rng.pick([
      `Years after the ${folioWorld.primaryPlace.adjective} remission`,
      `Season of the ${folioWorld.motifPalette[0]} oath`,
      `After the ${folioWorld.activeDispute.kind}`,
      `Third recension of ${folioWorld.institutions[0].displayName}`,
    ]),
    date: `regnal year ${rng.int(2, 41)}, ${rng.pick(["Month of First Dust", "Cistern Week", "Fast of Green Ink", "After the Date Harvest"])}`,
    region: folioWorld.primaryPlace.demonym,
    place: folioWorld.primaryPlace.displayName,
    tradition: folioWorld.institutions[0].displayName,
    narrator: folioWorld.narrator.displayName,
    scribe: scribe.displayName,
    audience: rng.pick([
      "novices at the lower gate",
      "provincial judges",
      "widows of the road",
      "kitchen witnesses",
      "archive readers",
      `${folioWorld.institutions[1].displayName} petitioners`,
    ]),
    focus: rng.pick([
      folioWorld.relics[0].displayName,
      folioWorld.activeDispute.stakes,
      folioWorld.activeDispute.evidence,
    ]),
    condition: manuscript.materialDescription,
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
  return { metadata, world: folioWorld };
}
