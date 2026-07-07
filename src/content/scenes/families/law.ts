import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createLawScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "law",
    premiseKind: "legal conflict",
    narrativeMode: "legal",
    concerns: ["inherited custom", "royal measure", "repair and ownership"],
    variantHints: ["conditional statute", "precedent narrative", "regional exception"],
  });
}
