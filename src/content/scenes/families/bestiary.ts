import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createBestiaryScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "bestiary",
    premiseKind: "creature report",
    narrativeMode: "catalogue",
    concerns: ["omen", "medicine", "regional custom"],
    variantHints: ["field observation", "life cycle", "regional comparison"],
  });
}
