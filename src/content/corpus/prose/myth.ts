import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const mythCorpus: readonly CorpusEntry[] = [
  ...entries("myth-opening", "myth", "opening", [
    "Before <RITUAL> had a name, <PLACE> remembered only wind and ash.",
    "In the first season, the river flowed beneath the earth to avoid the sun.",
    "Before gates, every threshold wandered freely.",
    "When the world was measured, <MOTIF> remained outside the cord.",
    "The oldest account begins with <RELIC> sleeping beneath unkindled cedar.",
  ], ["myth", "origin", "opening"], 2),
  ...entries("myth-setting", "myth", "setting", [
    "Mountains stood close enough to exchange their shadows.",
    "Rain waited inside bronze vessels for the sky to be opened.",
    "No household owned fire, and every child knew its hiding place.",
    "The first road led from one name to another.",
    "Ash fell upward around <PLACE>, carrying forgotten voices to the moon.",
  ], ["myth", "origin", "setting"], 2),
  ...entries("myth-action", "myth", "action", [
    "<RELIC> refused the fire until <RITUAL> was spoken a seventh time.",
    "<PERSON> folded the river and carried it beneath one arm.",
    "The first scribe scratched a doorway into the night and entered it.",
    "<RULER> buried the unmeasured year beneath <PLACE>.",
    "A widow poured rainwater into the dust and taught it memory.",
    "The hero closed every gate except the one inside his own name.",
  ], ["myth", "action", "transformation"], 2),
  ...entries("myth-witness", "myth", "witness", [
    "<MANUSCRIPT> says the mountain answered; another tradition records only the echo.",
    "The temple copy gives the deed to <RULER>; the river songs give it to a child.",
    "Three stones witnessed the covenant, but only the broken one spoke.",
    "The older singers saw a bird; later copies insist upon a flame.",
    "No witness agrees whether <RELIC> was found or remembered.",
  ], ["myth", "witness", "variant"], 2),
  ...entries("myth-consequence", "myth", "consequence", [
    "From that season onward, no oath spoken beside <PLACE> remained unchanged.",
    "Therefore every bridge keeps one foot in the land of the dead.",
    "Since then, ash remembers what fire refuses to name.",
    "The divided river became the boundary between promise and payment.",
    "For this reason, lamps bow when carried across a threshold.",
  ], ["myth", "consequence", "ritual-origin"], 2),
  ...entries("myth-reversal", "myth", "reversal", [
    "The hunter returned with the beast's name and found his own erased.",
    "The god escaped the sealed jar but left divinity inside it.",
    "They raised the mountain to hide <RELIC>, and the mountain became its sign.",
    "The dead taught the living to count, then refused to be numbered.",
    "What descended as judgment returned as rain.",
  ], ["myth", "reversal", "transformation"], 2),
  ...entries("myth-judgment", "myth", "judgment", [
    "Those who sought <RELIC> found only the measure of themselves.",
    "No one may own the first fire, because it remembers every hand.",
    "The river judges by carrying away both oath and witness.",
    "Whoever names the hidden gate must become its threshold.",
    "The gift was accepted only after the giver had forgotten it.",
  ], ["myth", "judgment"], 2),
  ...entries("myth-ambiguity", "myth", "ambiguity", [
    "Whether the voice belonged to <PLACE> or to the wind, no later copy agrees.",
    "The final verse may describe a birth, a burial, or the closing of a door.",
    "No tradition explains why the moon was written twice.",
    "The name beneath the ash resembles both <RULER> and the word for rain.",
    "Perhaps the relic dreamed the hero rather than the reverse.",
  ], ["myth", "ambiguity", "variant"], 2),
];
