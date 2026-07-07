import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createLamentScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "lament",
    premiseKind: "grief over loss",
    narrativeMode: "catalogue",
    concerns: ["abandoned household", "public ruin", "self-accusation"],
    variantHints: ["catalogue of absence", "public grief to private object", "denial to material proof"],
  });
}
