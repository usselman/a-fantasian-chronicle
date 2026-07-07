import type { Rng } from "../../../generation/rng";
import type { FolioWorld } from "../../entities/types";
import { createCommonFamilyScene } from "./common";

export function createChronicleScene(
  seed: string,
  rng: Rng,
  world: FolioWorld,
) {
  const mode = rng.pick(["royal-life", "heroic-battle"] as const);
  return createCommonFamilyScene(seed, rng, world, {
    family: "chronicle",
    premiseKind:
      mode === "royal-life" ? "royal life chronicle" : "heroic battle chronicle",
    narrativeMode: "chronological",
    concerns:
      mode === "royal-life"
        ? ["dynastic legitimacy", "public reform", "burial memory"]
        : ["campaign cost", "terrain", "sacrificial victory"],
    requiredChronicleMode: mode,
    variantHints:
      mode === "royal-life"
        ? ["compressed reign", "famine ledger narrative"]
        : ["siege chronology", "contradictory regional histories"],
  });
}
