import type { Rng } from "../../generation/rng";
import type { FolioWorld } from "../entities/types";
import type { SceneMotif, SemanticTag, SensoryPalette } from "./types";

const motifSeeds = [
  {
    seed: "split reed",
    physical: ["split reed", "double pen", "forked stalk"],
    social: ["divided inheritance", "two schools reading one line"],
    metaphor: ["a voice that arrives in halves", "a road with two debts"],
    scribal: ["bifurcated ruling line", "green correction above one half"],
    tags: ["textual", "legal"] as const,
  },
  {
    seed: "paired lamps",
    physical: ["paired lamps", "twin wicks", "double oil cup"],
    social: ["rival claimants at one threshold", "witnesses counted in pairs"],
    metaphor: ["light that proves and accuses", "mercy burning beside price"],
    scribal: ["two red initials", "matching thumb marks"],
    tags: ["sacred", "civic"] as const,
  },
  {
    seed: "salt mouth",
    physical: ["salt on the lip", "white crust", "brined cloth"],
    social: ["oath after thirst", "harbor debt"],
    metaphor: ["speech preserved by thirst", "truth that stings before it keeps"],
    scribal: ["salt-paled margin", "flaked ink near the mouth of a letter"],
    tags: ["mercantile", "legal"] as const,
  },
  {
    seed: "left hand",
    physical: ["left hand", "wrong sleeve", "reversed seal"],
    social: ["illicit succession", "service done out of order"],
    metaphor: ["obedience crossing itself", "honor wearing the wrong sleeve"],
    scribal: ["leftward gloss", "mirrored sigil"],
    tags: ["royal", "textual"] as const,
  },
  {
    seed: "dry channel",
    physical: ["dry channel", "empty sluice", "river stones"],
    social: ["famine remission", "soldiers without rations"],
    metaphor: ["authority flowing where water does not", "hunger with a legal bed"],
    scribal: ["water-dropped blank", "pale wash across the lower rule"],
    tags: ["agricultural", "royal"] as const,
  },
  {
    seed: "red thread",
    physical: ["red thread", "frayed hem", "dyed knot"],
    social: ["procession order", "household testimony"],
    metaphor: ["blood taught to behave like cloth", "kinship pulled through a needle"],
    scribal: ["red stitching in the quire", "thread-shadow in the gutter"],
    tags: ["domestic", "funerary"] as const,
  },
  {
    seed: "sealed grain",
    physical: ["sealed grain", "closed granary", "waxed bin"],
    social: ["rationed army", "tax withheld from widows"],
    metaphor: ["bread made into law", "hunger locked in a royal name"],
    scribal: ["wax crumb at the line end", "grain-shaped punctum"],
    tags: ["military", "agricultural", "royal"] as const,
  },
  {
    seed: "broken tessera",
    physical: ["broken tessera", "loose mosaic fish", "chipped stone eye"],
    social: ["city memory", "public grief set into floors"],
    metaphor: ["a face remembered by fragments", "beauty refusing to stay whole"],
    scribal: ["mosaic border miscolored", "square correction mark"],
    tags: ["civic", "funerary"] as const,
  },
];

export function createSceneMotifs(
  rng: Rng,
  world: FolioWorld,
): readonly SceneMotif[] {
  return Array.from({ length: 3 }, (_, index) => {
    const seed = rng.pick(motifSeeds);
    return {
      id: `motif-${index}`,
      seed: seed.seed,
      physical: rng.pick(seed.physical),
      social: rng.pick(seed.social),
      metaphor: rng.pick(seed.metaphor),
      scribalEcho: rng.pick(seed.scribal),
      tags: [...seed.tags, index === 0 ? "ritual" : "textual"] as SemanticTag[],
    };
  }).map((motif, index) =>
    index === 0 && world.motifPalette[0]
      ? { ...motif, physical: `${world.motifPalette[0]} ${motif.physical}` }
      : motif,
  );
}

export function createSensoryPalette(
  rng: Rng,
  motifs: readonly SceneMotif[],
): SensoryPalette {
  return {
    colors: [
      rng.pick(["cinnabar", "malachite", "lampblack", "salt-white"]),
      rng.pick(["saffron", "porphyry", "woad-blue", "ash-grey"]),
    ],
    sounds: [
      rng.pick(["chain scrape", "market bell", "low antiphon", "hoof on stone"]),
      rng.pick(["dry reed scratch", "bucket echo", "shield knock"]),
    ],
    textures: [
      rng.pick(["salt roughness", "oiled wool", "scraped vellum", "grain dust"]),
      motifs[0]?.physical ?? "thin wax",
    ],
    smells: [
      rng.pick(["lamp oil", "wet lime", "old grain", "cedar smoke"]),
      rng.pick(["salt fish", "rain on dust", "cold wax", "sour wine"]),
    ],
    weather: rng.pick([
      "first rain",
      "white noon",
      "winter wind",
      "dust before harvest",
      "cold dawn",
    ]),
  };
}
