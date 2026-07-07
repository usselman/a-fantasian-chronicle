import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createProphecyScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "prophecy",
    premiseKind: "omen sequence",
    narrativeMode: "visionary",
    concerns: ["deferred fulfillment", "misread signs", "dangerous certainty"],
    variantHints: ["sequence of signs", "symbolic vision", "retrospective fulfillment"],
  });
}
