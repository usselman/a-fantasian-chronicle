import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createGenealogyScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "genealogy",
    premiseKind: "lineage under pressure",
    narrativeMode: "legal",
    concerns: ["descent", "adoption", "namesake confusion"],
    variantHints: ["branching siblings", "adoption stronger than blood", "regnal succession without descent"],
  });
}
