import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const templeCorpus: readonly CorpusEntry[] = [
  ...entries("temple-opening", "hymn", "opening", [
    "Before the first bell, let every threshold be washed with rainwater.",
    "On the day when <MOTIF> is carried, kindle no private lamp.",
    "The procession begins where the temple kitchens divide the bread.",
    "Come barefoot to <PLACE>, bearing salt in an unsealed bowl.",
    "Let <RITUAL> be named only after the smoke has risen.",
  ], ["temple", "opening", "ritual", "formula"], 2),
  ...entries("temple-ritual", "hymn", "ritual", [
    "Wash <OBJECT>, bind it with linen, and lower it beneath the third lamp.",
    "Name <MOTIF> once for the living and twice for those without households.",
    "Pour oil at the threshold; carry ash to the river; return by another gate.",
    "Before <RITUAL>, name <MOTIF>; after it, leave the name unwritten.",
    "Let the youngest witness kindle the charcoal and the eldest deny the flame.",
    "Raise <RELIC> when the bronze bell fails, not when it rings.",
    "Fold the linen inward so that impurity cannot read its border.",
    "Bless the bread after division, for whole bread belongs only to memory.",
  ], ["temple", "ritual", "instruction", "parallel"], 2),
  ...entries("temple-witness", "hymn", "witness", [
    "The kitchen copy begins the fast at dusk; <MANUSCRIPT> waits for moonrise.",
    "Some saw smoke above <PLACE>; others saw only the soot it left.",
    "The pilgrims counted seven lamps, but the keepers prepared eight bowls.",
    "No priest remembers who first carried <RELIC> backward.",
    "The western shrine washes the seal; our house washes the hand.",
  ], ["temple", "witness", "ritual-variant"], 2),
  ...entries("temple-consequence", "hymn", "consequence", [
    "Whoever crosses the ash unwashed will dream of an unopened gate.",
    "After the fast, the poor received the offerings and the priests received the vessels.",
    "Because the lamp failed, the silence itself was accepted as invocation.",
    "From that feast onward, cedar smoke marked the beginning of winter.",
    "The blessing remained on the bowl after the grain was gone.",
  ], ["temple", "consequence", "custom"], 2),
  ...entries("temple-ambiguity", "hymn", "ambiguity", [
    "No rule explains whether a broken lamp still carries light.",
    "The older calendar places the feast before the event it remembers.",
    "A stain conceals whether the hand blessed the water or forbade it.",
    "The relic entered by the western gate, though that gate had not been built.",
    "Perhaps the final bow belongs to the offering rather than the altar.",
  ], ["temple", "ambiguity", "ritual-variant"], 2),
  ...entries("temple-judgment", "hymn", "judgment", [
    "Let no institution call hunger a purification it does not share.",
    "The clean vessel is not always the innocent one.",
    "A rite remembered only by officials has already lost its procession.",
    "Where bread is withheld, incense becomes accusation.",
    "The proper offering leaves enough oil for the copyist.",
  ], ["temple", "judgment", "ritual"], 2),
];
