import { entries } from "../helpers";
import type { CorpusEntry } from "../types";

export const colophonCorpus: readonly CorpusEntry[] = [
  ...entries("colophon-copy", "global", "colophon", [
    "Copied at <PLACE> while the ink remained cold.",
    "<SCRIBE> finished this leaf before the final bell.",
    "Compared with <MANUSCRIPT>; the doubtful line remains.",
    "Copied from a wet exemplar and trusted only this far.",
    "The first hand ends here; the stain continues.",
    "Finished under poor light with one reed remaining.",
    "Collated twice, though neither witness agreed.",
    "The exemplar failed after <EVIDENCE>.",
  ], ["colophon", "copying", "material"], 2),
  ...entries("colophon-hand", "global", "colophon", [
    "My hand is tired; the names are complete.",
    "The cold shortened this account.",
    "No oil remained for another correction.",
    "I copied the damage and not the guess.",
    "The next hand may judge the numeral.",
    "Bread failed before the ink did.",
    "A split reed made the final stroke.",
    "Let no cleaner hand improve this leaf.",
  ], ["colophon", "scribe", "embodied"], 2),
  ...entries("colophon-custody", "global", "colophon", [
    "<INSTITUTION> kept the leaf but not its title.",
    "The seal came later than the fold.",
    "Rain entered before the archive mark.",
    "The lower stain belongs to another binding.",
    "<MANUSCRIPT> preserves the shorter ending.",
    "A kitchen hand rescued these lines.",
    "The margin was scraped before winter court.",
    "No owner admitted the green correction.",
  ], ["colophon", "custody", "textual-criticism"], 2),
  ...entries("colophon-closing", "global", "colophon", [
    "The copy ends; <MOTIF> remains at the edge.",
    "Here the ruling hand laid down its reed.",
    "The final name is withheld from the page.",
    "May the reader count more carefully than I.",
    "The leaf closes without settling <STAKES>.",
    "Enough ink remains, but not enough certainty.",
    "What follows was lost before binding.",
    "The hand stops where the older road begins.",
  ], ["colophon", "closing", "ambiguity"], 2),
];
