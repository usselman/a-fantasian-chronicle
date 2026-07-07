import type { DocumentFamily } from "../../generation/model";
import type { Rng } from "../../generation/rng";
import type { FolioWorld } from "../entities/types";
import { createBestiaryScene } from "./families/bestiary";
import { createCalendarScene } from "./families/calendar";
import { createChronicleScene } from "./families/chronicle";
import { createCommentaryScene } from "./families/commentary";
import { createDreamScene } from "./families/dream";
import { createEpistleScene } from "./families/epistle";
import { createGenealogyScene } from "./families/genealogy";
import { createHagiographyScene } from "./families/hagiography";
import { createHymnScene } from "./families/hymn";
import { createLamentScene } from "./families/lament";
import { createLawScene } from "./families/law";
import { createMythScene } from "./families/myth";
import { createParableScene } from "./families/parable";
import { createProphecyScene } from "./families/prophecy";
import { createTransmittedSayingScene } from "./families/transmittedSaying";
import type { FolioScene } from "./types";
import { validateScene } from "./validation";

const sceneWriters: Record<
  DocumentFamily,
  (seed: string, rng: Rng, world: FolioWorld) => FolioScene
> = {
  chronicle: createChronicleScene,
  "transmitted-saying": createTransmittedSayingScene,
  hymn: createHymnScene,
  lament: createLamentScene,
  myth: createMythScene,
  prophecy: createProphecyScene,
  law: createLawScene,
  hagiography: createHagiographyScene,
  commentary: createCommentaryScene,
  epistle: createEpistleScene,
  parable: createParableScene,
  genealogy: createGenealogyScene,
  bestiary: createBestiaryScene,
  dream: createDreamScene,
  calendar: createCalendarScene,
};

export function createFolioScene(
  seed: string,
  family: DocumentFamily,
  rng: Rng,
  world: FolioWorld,
): { scene: FolioScene; warnings: string[] } {
  const scene = sceneWriters[family](seed, rng.fork(`scene:${family}`), world);
  const result = validateScene(scene);
  if (result.failures.length > 0)
    throw new Error(`Invalid scene ${scene.id}: ${result.failures.join("; ")}`);
  return { scene, warnings: result.warnings };
}
