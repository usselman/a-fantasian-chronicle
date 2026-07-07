import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createCalendarScene(seed: string, rng: Rng, world: FolioWorld) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "calendar",
    premiseKind: "seasonal reckoning",
    narrativeMode: "legal",
    concerns: ["feast order", "tax date", "local against imperial time"],
    variantHints: ["annual feast cycle", "local versus imperial calendar", "intercalation dispute"],
  });
}
