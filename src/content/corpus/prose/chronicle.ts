import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const chronicleCorpus: readonly CorpusEntry[] = [
  ...entries("chronicle-opening", "chronicle", "opening", [
    "In the <TURN> year, <RULER> ordered the eastern levy counted again.",
    "Before the second harvest, the road from <PLACE> disappeared beneath the river.",
    "The annal for this season begins with a bridge and ends with its toll.",
    "When <MOTIF> was carried through <PLACE>, the granaries were already empty.",
    "This was the year in which public measures ceased to agree.",
  ], ["chronicle", "opening", "annal", "formula"], 2),
  ...entries("chronicle-setting", "chronicle", "setting", [
    "The eastern levy arrived after the flood had already been measured.",
    "Cedar scaffolds stood above the gate while families slept beneath them.",
    "The road crews found bronze nails, three graves, and no foundation stone.",
    "Famine entered <PLACE> first as a correction to the grain account.",
    "The river changed course beside the tax house and was fined for trespass.",
  ], ["chronicle", "setting", "administration"], 2),
  ...entries("chronicle-action", "chronicle", "action", [
    "<RULER> ordered <OBJECT> brought to <PLACE> and measured before witnesses.",
    "The bridge tax was paid in salt and carried away in wet baskets.",
    "Workers lowered cedar beams while clerks raised the assessed value of the river.",
    "<NARRATOR> copied the levy by household, tool, injury, and missing son.",
    "Soldiers opened the northern road, then charged the displaced families for using it.",
  ], ["chronicle", "action", "public-works", "tax"], 2),
  ...entries("chronicle-witness", "chronicle", "witness", [
    "<NARRATOR> saw the gate opened once; <MANUSCRIPT> records that it opened twice.",
    "The masons remember a collapse; the treasury remembers an improvement.",
    "Three ferrymen saw the siege begin, but none agreed which bank was attacked.",
    "The census names every widow and omits every official.",
    "One account counts the dead; another counts only the unpaid helmets.",
  ], ["chronicle", "witness", "parallel"], 2),
  ...entries("chronicle-consequence", "chronicle", "consequence", [
    "The new road shortened the royal journey and lengthened every peasant debt.",
    "After the walls were raised, the market moved outside them.",
    "The repaired bridge carried troops east and refugees west.",
    "By winter the public cistern held rainwater, lime, and two disputed bodies.",
    "The decree ended the famine in the annals but not in the kitchens.",
  ], ["chronicle", "consequence", "irony"], 2),
  ...entries("chronicle-reversal", "chronicle", "reversal", [
    "The besiegers departed when the city opened its empty granaries.",
    "A levy sent to restore order returned carrying the rebels' petitions.",
    "The foundation stone proved to be an older boundary marker.",
    "The river spared the palace and erased the archive that recorded its taxes.",
    "What the decree called reconstruction, the households called a second ruin.",
  ], ["chronicle", "reversal", "administration"], 2),
  ...entries("chronicle-judgment", "chronicle", "judgment", [
    "The governor was praised for saving grain that no household received.",
    "Let the cost of the bridge be entered beside the names it displaced.",
    "The annalist records victory because defeat required more ink.",
    "No ruler owns a river merely by naming both banks.",
    "The dead were counted correctly only after they ceased to matter to the levy.",
  ], ["chronicle", "judgment", "irony"], 2),
  ...entries("chronicle-observation", "chronicle", "ambiguity", [
    "No record says who paid the ferrymen.",
    "The siege date is written over a harvest tally.",
    "The final wagon carried neither grain nor names.",
    "Only the bridge account survives the bridge.",
    "The eastern copy calls the destruction a foundation.",
  ], ["chronicle", "ambiguity", "observation"], 2),
];
