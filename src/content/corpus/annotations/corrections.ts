import { notes } from "../helpers";
import type { CorpusEntry } from "../types";

export const correctionNotes: readonly CorpusEntry[] = notes("note-correction", "correction", [
  "Read ‘widow,’ not ‘judge.’", "The numeral was altered.", "Final letter scraped away.",
  "Not seven; the stroke is smoke.", "The old ink ends at ‘gate.’", "Reverse these two names.",
  "The hook belongs below.", "One lamp, not three.", "Read ‘cedar’ under the stain.",
  "The second hand doubled this word.", "Restore the missing negative.", "This line begins above.",
  "The red stroke is later.", "A fold hides the verb.", "Perhaps ‘river’; the tail is wrong.",
  "The first numeral remains sound.", "Do not supply a king.", "The name ends before the scrape.",
  "Move this after the oath.", "The lower dot is dirt.", "Read the thinner hand first.",
  "The final word is ‘bread.’",
], ["technical", "doubtful"]);
