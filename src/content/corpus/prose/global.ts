import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const globalCorpus: readonly CorpusEntry[] = [
  ...entries("global-opening", "global", "opening", [
    "At <PLACE>, <NARRATOR> set down the account before the lamps were counted.",
    "The copy kept by <INSTITUTION> begins with <EVIDENCE>, though the first hand is uncertain.",
    "Before <TURN>, the gate stood open and no one called it mercy.",
    "On the day when <MOTIF> was carried, every household barred a different door.",
    "This account begins where <MANUSCRIPT> loses its first leaf.",
  ], ["opening", "archive", "formula"]),
  ...entries("global-setting", "global", "setting", [
    "Rain reached the archive before the messengers.",
    "Wax softened on the seals, but the debts remained legible.",
    "The road smelled of wet linen, lampblack, and opened cedar.",
    "Beyond <PLACE>, the river carried ash against its own current.",
    "At dusk the bronze bells counted one hour too many.",
  ], ["setting", "material", "observation"]),
  ...entries("global-action", "global", "action", [
    "<PERSON> carried <RELIC> through <PLACE>, while <PRESSURE> made every witness cautious.",
    "<SCRIBE> folded the ruling twice and bound it with broken cord.",
    "They washed <OBJECT> in rainwater, traced it with ochre, and returned it to the dark.",
    "<ROLE_A> lifted the seal; <ROLE_B> counted the hands beneath it.",
    "Before the lamps failed, <NARRATOR> copied the names that could still be read.",
  ], ["action", "gesture", "material"]),
  ...entries("global-witness", "global", "witness", [
    "<MANUSCRIPT> preserves <CLAIM_A>; another hand answers with <CLAIM_B>.",
    "No witness counted alike, though each swore by the same lamp.",
    "Where one saw bread, another saw tribute.",
    "<NARRATOR> heard the bell once; the market record requires three strokes.",
    "The gate was opened so often that the hinges became testimony.",
  ], ["witness", "parallel", "dispute"]),
  ...entries("global-consequence", "global", "consequence", [
    "Therefore <DISPUTE_PARTY_A> guarded <EVIDENCE>, and <DISPUTE_PARTY_B> guarded the debt.",
    "From that season onward, salt was weighed beside every oath.",
    "The bridge kept the payment after both parties forgot it.",
    "Thus the copy survived, but the reason for copying it did not.",
    "Afterward, children learned the river names before the kings.",
  ], ["consequence", "custom", "memory"]),
  ...entries("global-reversal", "global", "reversal", [
    "The seal proved the letter false, then proved the accusation true.",
    "What had been entered as tribute returned as famine relief.",
    "The witness recanted only after everyone believed him.",
    "They opened the gate to end the dispute and found the dispute waiting outside.",
    "The correction restored the name but destroyed the lineage.",
  ], ["reversal", "irony"]),
  ...entries("global-judgment", "global", "judgment", [
    "Let the hand that altered the numeral pay for the missing grain.",
    "No ruling is clean when the evidence has been washed.",
    "Those who price <RELIC> must also price <STAKES>.",
    "The court accepted the seal and distrusted the hand beneath it.",
    "A debt remembered by no household belongs to the archive.",
  ], ["judgment", "formula", "law"]),
  ...entries("global-ambiguity", "global", "ambiguity", [
    "Whether this was <RITUAL> or warning, the stain does not permit judgment.",
    "The final letter may be a name, a number, or the beginning of rain.",
    "No copy explains why the lamp was buried upright.",
    "The ash preserves a thumbprint belonging to no recorded hand.",
    "What happened beyond the threshold is written only on the missing leaf.",
  ], ["ambiguity", "damage", "textual-criticism"]),
];
