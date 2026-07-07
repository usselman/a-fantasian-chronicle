import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createEpistleScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "epistle",
    premiseKind: "letter under obligation",
    narrativeMode: "dialogic",
    concerns: ["delayed messenger", "material proof", "rebuke before peace"],
    variantHints: ["request with material proof", "travel account with warning", "rebuke before greeting"],
  });
}
