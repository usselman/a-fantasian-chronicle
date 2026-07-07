import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createParableScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "parable",
    premiseKind: "tested rule",
    narrativeMode: "retrospective",
    concerns: ["ambiguous obligation", "recognition", "reversal without moral"],
    variantHints: ["delayed reversal", "nested parable", "damaged anti-parable"],
  });
}
