import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const lamentCorpus: readonly CorpusEntry[] = [
  ...entries("lament-opening", "lament", "opening", [
    "<PLACE> has lost its lamp, and <NARRATOR> has lost the word for returning.",
    "We came to the gate carrying names that no house would receive.",
    "The road home ends where the ash begins.",
    "Before winter, every bell in <PLACE> learned silence.",
    "I call the household, but only the folded linen answers.",
  ], ["lament", "opening", "loss"], 2),
  ...entries("lament-lament", "lament", "lament", [
    "No gate remembers our names.",
    "The empty road keeps every footprint except ours.",
    "We washed the bowls for those who did not return.",
    "Cedar smoke rises from houses without roofs.",
    "The river carries homeward what we cannot follow.",
    "Our dead are copied clearly; our living names are rubbed away.",
    "The last lamp spends itself on an abandoned threshold.",
    "Who will bind the broken cord when the household is gone?",
    "Rain fills the foundation where children once counted kings.",
    "I found your name beneath the tax and lost it beneath the correction.",
  ], ["lament", "loss", "refrain"], 2),
  ...entries("lament-witness", "lament", "witness", [
    "The western road saw us leave; no road saw us return.",
    "<MANUSCRIPT> counts seven dead, but the kitchen remembers nine bowls.",
    "One singer names the city; another cannot finish the first syllable.",
    "The ruined gate bears handprints too small for soldiers.",
    "No witness recalls when the bells ceased.",
  ], ["lament", "witness", "memory"], 2),
  ...entries("lament-consequence", "lament", "consequence", [
    "Since then, every spring arrives carrying borrowed ash.",
    "The surviving households speak softly around empty measures.",
    "Our exile became a road on other people's maps.",
    "The broken ritual continues without those it was meant to bless.",
    "Children inherit the keys to doors that no longer stand.",
  ], ["lament", "consequence", "exile"], 2),
  ...entries("lament-ambiguity", "lament", "ambiguity", [
    "Perhaps the erased name was yours; perhaps grief supplies it.",
    "No one knows whether the final mark is a tear or rain.",
    "The road may continue beneath the missing lines.",
    "A hand has written ‘return,’ but not to whom.",
    "The last house could be ruined or merely folded from sight.",
  ], ["lament", "ambiguity", "damage"], 2),
];
