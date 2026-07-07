import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createCommentaryScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "commentary",
    premiseKind: "disputed lemma",
    narrativeMode: "legal",
    concerns: ["textual authority", "grammar as accusation", "variant reading"],
    variantHints: ["line by line gloss", "manuscript comparison", "hostile scholion"],
  });
}
