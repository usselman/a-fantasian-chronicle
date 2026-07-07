import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createHymnScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "hymn",
    premiseKind: "ritual praise",
    narrativeMode: "liturgical",
    concerns: ["praise under fear", "petition", "sacred contradiction"],
    variantHints: ["antiphonal exchange", "litany with response", "processional sequence"],
  });
}
