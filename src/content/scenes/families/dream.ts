import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createDreamScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "dream",
    premiseKind: "vision with interpretation",
    narrativeMode: "visionary",
    concerns: ["false waking", "fear", "shared image"],
    variantHints: ["repeated room", "journey through impossible architecture", "shared dream"],
  });
}
