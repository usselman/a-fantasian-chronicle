import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const commentaryCorpus: readonly CorpusEntry[] = [
  ...entries("commentary-opening", "commentary", "opening", [
    "The shorter reading is probably older, though age does not make it kind.",
    "This passage survives in three orders and two incompatible hands.",
    "The title belongs to the later quire, not to the argument below it.",
    "<MANUSCRIPT> begins where the western archive inserts a king.",
    "The commentator first distinguishes the stain from the correction.",
  ], ["commentary", "opening", "textual-criticism"], 2),
  ...entries("commentary-witness", "commentary", "witness", [
    "Some copies soften this reading.",
    "The older recension knows nothing of kings.",
    "No margin preserves the missing title.",
    "The western archive expands the sentence after <EVIDENCE>.",
    "<MANUSCRIPT> omits the name but preserves the accusation.",
    "The river copy reverses <DISPUTE_PARTY_A> and <DISPUTE_PARTY_B>.",
  ], ["commentary", "witness", "recension"], 2),
  ...entries("commentary-interpretation", "commentary", "interpretation", [
    "The older reading favors <CLAIM_A>, but the scraped letter serves <CLAIM_B>.",
    "A later hand preferred certainty.",
    "The correction creates a greater difficulty.",
    "This answer solves only the newer question.",
    "The longer reading explains too much.",
    "The repeated gate is rhetorical, not architectural.",
    "Here ‘bread’ means obligation, except where the account is literal.",
    "The institutional reading depends upon a numeral no longer visible.",
  ], ["commentary", "interpretation", "textual-criticism"], 2),
  ...entries("commentary-correction", "commentary", "correction", [
    "Read the rubbed letter as a hook, not a crown.",
    "The second clause belongs after the witness list.",
    "Restore <MOTIF> only if the lower stroke is original.",
    "The name was erased before the red rubric was added.",
    "Do not supply a ruler where the exemplar has only rain.",
  ], ["commentary", "correction", "paleography"], 2),
  ...entries("commentary-reversal", "commentary", "reversal", [
    "The harmonizing correction produces a second contradiction.",
    "By defending the older order, the gloss proves it was already lost.",
    "The added title makes the untitled fragment less intelligible.",
    "What appears to be omission may be the only original restraint.",
    "The clearer numeral creates the less plausible account.",
  ], ["commentary", "reversal", "textual-criticism"], 2),
  ...entries("commentary-judgment", "commentary", "judgment", [
    "Prefer the reading that does not explain its own survival.",
    "A difficult line is not improved merely by becoming institutional.",
    "The shorter witness preserves the wound; the longer one bandages it.",
    "No correction should be trusted for agreeing with its patron.",
    "Where every copy is certain, suspect the common ancestor.",
  ], ["commentary", "judgment", "editorial-principle"], 2),
  ...entries("commentary-ambiguity", "commentary", "ambiguity", [
    "The ink changes, but perhaps only because the lamp was moved.",
    "The missing word could name <RELIC> or deny it.",
    "No surviving copy proves whether the silence was deliberate.",
    "The fold crosses the sentence at precisely the disputed verb.",
    "A scraped title remains visible only when the leaf is wet.",
  ], ["commentary", "ambiguity", "material"], 2),
];
