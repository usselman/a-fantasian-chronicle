import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const dreamCorpus: readonly CorpusEntry[] = [
  ...entries("dream-opening", "dream", "opening", [
    "I entered <PLACE> before my shadow arrived.",
    "In the dream, the fifth gate rebuilt the year.",
    "The lamp entered before the priest.",
    "I woke inside <MANUSCRIPT>, between the erased title and the first rain.",
    "At dusk, every door opened toward the mountain.",
  ], ["dream", "opening", "altered-causality"], 2),
  ...entries("dream-setting", "dream", "setting", [
    "The river remembered tomorrow.",
    "No shadow agreed with its owner.",
    "Rain fell only inside the sealed houses.",
    "The road slept beneath a blanket of written names.",
    "Bronze bells floated above <PLACE>, ringing downward.",
  ], ["dream", "setting", "impossible-image"], 2),
  ...entries("dream-action", "dream", "action", [
    "The child carried yesterday beneath one arm.",
    "The dead measured rain with an unbroken cord.",
    "<RELIC> drank from the shadow of <PLACE>.",
    "<NARRATOR> folded the moon and placed it beneath the threshold.",
    "A house removed its roof and wore it as a crown.",
    "The scribe erased the river until the fish became legible.",
  ], ["dream", "action", "metamorphosis"], 2),
  ...entries("dream-witness", "dream", "witness", [
    "Each witness wore the face of the person who doubted them.",
    "<MANUSCRIPT> dreamed the same rain but placed it in another century.",
    "The walls testified in a language understood only by doors.",
    "Three sleepers saw one lamp; the lamp saw none of them.",
    "My reflection denied that I had entered.",
  ], ["dream", "witness", "identity"], 2),
  ...entries("dream-reversal", "dream", "reversal", [
    "I buried <OBJECT> and woke beneath it.",
    "The gate opened, but the city remained outside.",
    "The river crossed the bridge and charged it passage.",
    "When the dead awoke, we became their dream.",
    "I followed my footprints until they began following me.",
  ], ["dream", "reversal", "altered-causality"], 2),
  ...entries("dream-consequence", "dream", "consequence", [
    "Afterward, every spoken name cast two shadows.",
    "For seven mornings, the wells remembered salt.",
    "Since then, <MOTIF> appears whenever a door is forgotten.",
    "The dream ended, but its weather continued.",
    "At waking, one year remained folded beneath my tongue.",
  ], ["dream", "consequence", "symbolic-weather"], 2),
  ...entries("dream-ambiguity", "dream", "ambiguity", [
    "I cannot tell whether the mountain bowed or merely grew tired.",
    "The moon was written twice, once in ash and once in water.",
    "Perhaps the door spoke; perhaps the house remembered opening.",
    "No part of the dream explains the second pair of hands.",
    "On waking, <EVIDENCE> lay where the shadow had been.",
  ], ["dream", "ambiguity", "impossible-image"], 2),
];
