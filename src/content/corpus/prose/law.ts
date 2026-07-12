import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const lawCorpus: readonly CorpusEntry[] = [
  ...entries("law-opening", "law", "opening", [
    "Let the following ruling govern every boundary marked after <TURN>.",
    "Concerning <OBJECT>, its breaking, lending, burial, and disputed return.",
    "These are the measures accepted at <PLACE> when no seal remains whole.",
    "If <CLAIM_A> is entered first, hear <CLAIM_B> before the lamps are trimmed.",
    "The older statute begins with the witness and ends with the field.",
  ], ["law", "opening", "formula"], 2),
  ...entries("law-action", "law", "action", [
    "If <OBJECT> is broken before witnesses, let its value be measured before repair.",
    "When a boundary stone moves in floodwater, the river owes no compensation.",
    "If two households claim one seal, each must produce the hand that warmed it.",
    "Let the borrower return the cord with every original knot.",
    "Whoever opens a grave for evidence must close it before judgment.",
    "If bread is pledged twice, the hungry claimant is heard first.",
  ], ["law", "conditional", "statute"], 2),
  ...entries("law-witness", "law", "witness", [
    "One witness establishes possession; two establish doubt; three establish a fee.",
    "A seal may testify only when its owner cannot profit from the mark.",
    "The testimony of a ferryman is valid on either bank, but not midstream.",
    "<MANUSCRIPT> admits household memory where the court copy requires bronze.",
    "No corrected numeral may condemn the hand that first copied it.",
  ], ["law", "witness", "evidence", "parallel"], 2),
  ...entries("law-consequence", "law", "consequence", [
    "The false measure is broken publicly and buried beside the true one.",
    "A debt inherited without its account is reduced by one season.",
    "Whoever conceals rain damage accepts the missing words as testimony.",
    "The household that closes a customary road must feed those turned away.",
    "An oath taken over borrowed ash binds the lender first.",
  ], ["law", "consequence", "ruling"], 2),
  ...entries("law-reversal", "law", "reversal", [
    "If the accuser profits from silence, silence shall answer for the accused.",
    "A stolen seal returned before dawn remains stolen but loses its authority.",
    "Where both boundaries are false, the disputed ground becomes a road.",
    "If the dead debtor appears in the witness list, hear the widow instead.",
    "A correction that creates a crime cannot serve as proof of it.",
  ], ["law", "exception", "reversal"], 2),
  ...entries("law-judgment", "law", "judgment", [
    "The market court awards the bowl and divides the accusation.",
    "Let compensation follow the injured hand, not the profitable account.",
    "No institution may inherit a debt it secretly enlarged.",
    "The shorter boundary prevails when both were measured in darkness.",
    "A witness paid in salt may still speak, but the salt must be counted.",
  ], ["law", "judgment", "precedent"], 2),
  ...entries("law-ambiguity", "law", "ambiguity", [
    "The clause concerning rainwater is lost after the word ‘except.’",
    "No recension agrees whether the penalty is bread or exile.",
    "The numeral resembles three, eight, and a closed eye.",
    "The statute names a gate unknown to the present city.",
    "Whether the ferryman is judge or witness remains disputed.",
  ], ["law", "ambiguity", "damaged-evidence"], 2),
];
