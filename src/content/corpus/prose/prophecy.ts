import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const prophecyCorpus: readonly CorpusEntry[] = [
  ...entries("prophecy-opening", "prophecy", "opening", [
    "When <TURN> comes beneath <MOTIF>, <RULER> will ask the sealed gate for witness.",
    "After the bronze bell speaks without a hand, count no ordinary year.",
    "The vision begins where the river crosses its future bed.",
    "Before the ash calendar closes, <PLACE> will receive an unnamed procession.",
    "Hear what the broken cord foretells concerning <STAKES>.",
  ], ["prophecy", "opening", "formula"], 2),
  ...entries("prophecy-prophecy", "prophecy", "prophecy", [
    "A ruler will enter by the gate rebuilt from erased names.",
    "The seventh lamp will burn beneath rainwater and remain dry.",
    "Children will measure the river after officials forget its banks.",
    "<RELIC> will be lifted when no living hand claims it.",
    "The bridge will demand the debt once owed to the road.",
    "Ash will fall upon <PLACE>, but only the sealed houses will burn.",
  ], ["prophecy", "future", "image"], 2),
  ...entries("prophecy-witness", "prophecy", "witness", [
    "<MANUSCRIPT> places this sign before the famine; the hill copy places it after.",
    "Three dreamers saw the gate, though each named another city.",
    "The temple witness records smoke where the court records soldiers.",
    "No copy agrees whether the promised bell has already rung.",
    "The oldest hand marks the vision as fulfilled, then scrapes away the date.",
  ], ["prophecy", "witness", "variant"], 2),
  ...entries("prophecy-consequence", "prophecy", "consequence", [
    "Those who hoard the measure will inherit what cannot be counted.",
    "Afterward, every threshold will remember which exile crossed it.",
    "The unburied seal will divide household from household.",
    "For one season, rain will serve as both witness and sentence.",
    "The final levy will collect names instead of salt.",
  ], ["prophecy", "consequence", "judgment"], 2),
  ...entries("prophecy-reversal", "prophecy", "reversal", [
    "The expected conqueror will arrive carrying bread.",
    "The gate that saves <PLACE> will erase its royal title.",
    "What appears as famine will empty only the treasury.",
    "The dead will return, but only to correct the calendar.",
    "The hidden fire will preserve the house it was meant to consume.",
  ], ["prophecy", "reversal", "irony"], 2),
  ...entries("prophecy-ambiguity", "prophecy", "ambiguity", [
    "Perhaps the sign names our season; perhaps the copyist's.",
    "The promised river may be water, lineage, or invading speech.",
    "No gloss identifies the child who carries <OBJECT>.",
    "The final image could announce return or forbid it.",
    "A later hand has made every warning sound fulfilled.",
  ], ["prophecy", "ambiguity", "interpretation"], 2),
];
