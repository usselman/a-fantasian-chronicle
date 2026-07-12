import type { CorpusEntry, NarrativeRole } from "./types";
import type { DocumentFamily } from "../../generation/model";

const entry = (
  id: string, family: DocumentFamily | "global", role: NarrativeRole,
  text: string, tags: readonly string[], weight = 1,
): CorpusEntry => ({
  id, family, variant: "incremental-core", role, discourse: role,
  tone: tags.includes("lament") ? "grieving" : "archival",
  positions: role === "opening" ? ["begin"] : role === "judgment" ? ["end"] : ["middle", "end"],
  mayBegin: role === "opening" || role === "setting", mayEnd: role !== "opening",
  requiredSlots: [...new Set(text.match(/<[A-Z_]+>/g) ?? [])] as CorpusEntry["requiredSlots"],
  optionalSlots: [], text, annotationKind: undefined,
  minTokens: 5, maxTokens: 48, tags, weight,
});

export const proseCorpus: readonly CorpusEntry[] = [
  entry("global-opening-1", "global", "opening", "At <PLACE>, <NARRATOR> set down the account before the lamps were counted.", ["opening", "setting"]),
  entry("global-opening-2", "global", "opening", "The copy kept by <INSTITUTION> begins with <EVIDENCE>, though the first hand is uncertain.", ["opening", "witness"]),
  entry("global-action-1", "global", "action", "<PERSON> carried <RELIC> through <PLACE>, while <PRESSURE> made every witness cautious.", ["action"]),
  entry("global-witness-1", "global", "witness", "<MANUSCRIPT> preserves <CLAIM_A>; another hand answers with <CLAIM_B>.", ["witness", "dispute"]),
  entry("global-consequence-1", "global", "consequence", "Therefore <DISPUTE_PARTY_A> guarded <EVIDENCE>, and <DISPUTE_PARTY_B> guarded the debt.", ["consequence"]),
  entry("global-ambiguity-1", "global", "ambiguity", "Whether this was <RITUAL> or warning, the stain does not permit judgment.", ["ambiguity", "damage"]),
  entry("chronicle-event-1", "chronicle", "action", "In the season of <MOTIF>, <RULER> ordered <OBJECT> brought to <PLACE>.", ["action", "chronicle"], 2),
  entry("chronicle-witness-1", "chronicle", "witness", "<NARRATOR> saw the gate opened once; <MANUSCRIPT> records that it opened twice.", ["witness", "chronicle"], 2),
  entry("parable-pressure-1", "parable", "action", "<ROLE_A> asked <ROLE_B> for <OBJECT>, but received only the measure of it.", ["action", "parable"], 2),
  entry("parable-end-1", "parable", "judgment", "Thus the one who priced <RELIC> could not price <STAKES>.", ["judgment", "parable"], 2),
  entry("hymn-ritual-1", "hymn", "ritual", "Before <RITUAL>, name <MOTIF>; after it, leave the name unwritten.", ["ritual", "refrain"], 2),
  entry("lament-loss-1", "lament", "lament", "<PLACE> has lost its lamp, and <NARRATOR> has lost the word for returning.", ["lament"], 2),
  entry("prophecy-turn-1", "prophecy", "prophecy", "When <TURN> comes beneath <MOTIF>, <RULER> will ask the sealed gate for witness.", ["prophecy"], 2),
  entry("dream-image-1", "dream", "ambiguity", "I saw <RELIC> drinking from the shadow of <PLACE>, and no one called it strange.", ["dream", "ambiguity"], 2),
  entry("commentary-reading-1", "commentary", "interpretation", "The older reading favors <CLAIM_A>, but the scraped letter serves <CLAIM_B>.", ["interpretation", "correction"], 2),
];

const note = (id: string, kind: NonNullable<CorpusEntry["annotationKind"]>, text: string): CorpusEntry => ({
  ...entry(id, "global", kind === "correction" ? "correction" : "witness", text, [kind, "scribal"]),
  annotationKind: kind, minTokens: 2, maxTokens: kind === "reconstruction" ? 22 : 16,
});

export const annotationCorpus: readonly CorpusEntry[] = [
  note("note-correction-1", "correction", "Perhaps ‘widow’; the hook is wrong."),
  note("note-correction-2", "correction", "The old ink ends at ‘gate.’"),
  note("note-dissent-1", "dissent", "Our house does not read this."),
  note("note-dissent-2", "dissent", "He names himself falsely."),
  note("note-witness-1", "witness-note", "I saw no second lamp."),
  note("note-witness-2", "witness-note", "Not so in <MANUSCRIPT>."),
  note("note-complaint-1", "complaint", "The hungry hand lies here."),
  note("note-complaint-2", "complaint", "Cold ink; no bread."),
  note("note-variant-1", "variant", "The river copy gives another name."),
  note("note-reconstruction-1", "reconstruction", "Three lines lost beneath the stain."),
  note("note-canonical-1", "canonical-addition", "The seal came later."),
];

export function validateCorpus(entries: readonly CorpusEntry[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const value of entries) {
    if (ids.has(value.id)) errors.push(`duplicate corpus id ${value.id}`);
    ids.add(value.id);
    if (!value.text.trim()) errors.push(`empty corpus text ${value.id}`);
    if (value.minTokens < 1 || value.maxTokens < value.minTokens) errors.push(`invalid corpus limits ${value.id}`);
  }
  return errors;
}

export type { CorpusEntry, NarrativeRole, SemanticToken } from "./types";
