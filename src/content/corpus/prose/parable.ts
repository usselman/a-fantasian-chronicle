import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const parableCorpus: readonly CorpusEntry[] = [
  ...entries("parable-opening", "parable", "opening", [
    "A ferryman and a judge inherited the same broken measure.",
    "<ROLE_A> came to <PLACE> carrying bread that could not be divided.",
    "Two debtors slept beneath one gate and dreamed of different creditors.",
    "A child found <OBJECT> where three elders had finished searching.",
    "There was a keeper who counted every lamp except the one he carried.",
  ], ["parable", "opening", "formula"], 2),
  ...entries("parable-action", "parable", "action", [
    "<ROLE_A> asked <ROLE_B> for <OBJECT>, but received only the measure of it.",
    "The widow divided the loaf and gave the larger half to the scale.",
    "One traveler sealed the jar; another sealed the road leading to it.",
    "The borrower returned the cord knotted once for every excuse.",
    "They carried <RELIC> around the market until its price forgot them.",
  ], ["parable", "action", "gesture"], 2),
  ...entries("parable-witness", "parable", "witness", [
    "Some say the judge smiled; others insist that only the seal was crooked.",
    "Where one counted sheep, another counted witnesses.",
    "The child remembered rain, though every elder remembered debt.",
    "<MANUSCRIPT> preserves the answer and omits the question.",
    "No listener agreed which traveler had arrived first.",
  ], ["parable", "witness", "parallel"], 2),
  ...entries("parable-consequence", "parable", "consequence", [
    "By dusk, the empty bowl owed more than the full one.",
    "Therefore the gate admitted everyone except its keeper.",
    "The divided bread fed the witnesses and starved the judgment.",
    "From then on, the village weighed silence with the grain.",
    "The debt vanished only after it had passed through every household.",
  ], ["parable", "consequence", "irony"], 2),
  ...entries("parable-reversal", "parable", "reversal", [
    "The thief restored the seal and kept the accusation.",
    "The judge asked for proof and was shown his own measure.",
    "The guest became host when the house refused its owner.",
    "What the elder called mercy, the child returned as change.",
    "The lamp went dark, and only then did everyone see the road.",
  ], ["parable", "reversal", "irony"], 2),
  ...entries("parable-judgment", "parable", "judgment", [
    "Thus the one who priced <RELIC> could not price <STAKES>.",
    "A borrowed seal leaves an owner's debt.",
    "Whoever counts another's hunger must show the measure.",
    "The road belongs least to the traveler who closes it.",
    "A truthful witness may still serve a false scale.",
  ], ["parable", "judgment", "proverb"], 2),
];
