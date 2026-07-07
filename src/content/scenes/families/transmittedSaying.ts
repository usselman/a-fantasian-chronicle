import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createTransmittedSayingScene(
  seed: string,
  rng: Rng,
  world: FolioWorld,
) {
  return createCommonFamilyScene(seed, rng, world, {
    family: "transmitted-saying",
    premiseKind: "chain of saying",
    narrativeMode: "dialogic",
    concerns: ["authority of memory", "hospitality", "witness fees"],
    variantHints: ["chain before saying", "rival chains", "lost final clause"],
  });
}
