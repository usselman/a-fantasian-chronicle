import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createHagiographyScene(
  seed: string,
  rng: Rng,
  world: FolioWorld,
) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "hagiography",
    premiseKind: "life of sanctity",
    narrativeMode: "retrospective",
    concerns: ["ordinary service", "contested miracle", "relic custody"],
    variantHints: ["ordinary service elevated", "contested miracle", "journey and refusal"],
  });
}
