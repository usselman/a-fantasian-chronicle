import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createMythScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "myth",
    premiseKind: "origin account",
    narrativeMode: "retrospective",
    concerns: ["first debt", "division", "origin of law"],
    variantHints: ["creation by division", "divine quarrel", "origin of law"],
  });
}
