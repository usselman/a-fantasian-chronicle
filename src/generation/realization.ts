import {
  annotationCorpus,
  isDirectOutputEntry,
  proseCorpus,
  type CorpusEntry,
  type NarrativeRole,
  type SemanticToken,
} from "../content/corpus";
import { cleanText, sentence, weightedPick } from "../content/grammar/text";
import type { FolioWorld } from "../content/entities/types";
import type { AnnotationEntry, DocumentFamily, ManuscriptBlock } from "./model";
import { generateMarkov, tokenize, trainMarkov } from "./markov";
import type { Rng } from "./rng";

export type PassageProfileName = "fragment" | "brief" | "standard" | "extended" | "dense";
export interface PassageProfile {
  name: PassageProfileName; blockRange: readonly [number, number]; proseWords: readonly [number, number];
  annotationBudget: number; abruptEnding: number; illustration: "early" | "middle" | "late" | "any";
}
const profiles: readonly (PassageProfile & { weight: number })[] = [
  { name: "fragment", weight: 10, blockRange: [1, 2], proseWords: [12, 70], annotationBudget: 1, abruptEnding: .55, illustration: "any" },
  { name: "brief", weight: 24, blockRange: [2, 4], proseWords: [45, 150], annotationBudget: 1, abruptEnding: .22, illustration: "early" },
  { name: "standard", weight: 38, blockRange: [4, 7], proseWords: [110, 300], annotationBudget: 2, abruptEnding: .08, illustration: "middle" },
  { name: "extended", weight: 20, blockRange: [6, 10], proseWords: [220, 520], annotationBudget: 3, abruptEnding: .04, illustration: "late" },
  { name: "dense", weight: 8, blockRange: [8, 14], proseWords: [320, 720], annotationBudget: 4, abruptEnding: .02, illustration: "middle" },
];
export const passageProfiles = profiles;
export interface NarrativePlanTemplate {
  required: readonly NarrativeRole[];
  optional: readonly NarrativeRole[];
  repeatable: readonly NarrativeRole[];
  endings: readonly NarrativeRole[];
}
const defaultNarrativePlan: NarrativePlanTemplate = {
  required: ["opening", "consequence"],
  optional: ["action", "witness", "ambiguity"],
  repeatable: ["action"],
  endings: ["judgment", "ambiguity", "colophon"],
};
export const familyNarrativePlans: Partial<Record<DocumentFamily, NarrativePlanTemplate>> = {
  chronicle: { required: ["action", "consequence"], optional: ["setting", "witness", "reversal"], repeatable: ["action"], endings: ["judgment", "ambiguity", "colophon"] },
  parable: { required: ["setting", "action", "consequence"], optional: ["witness", "reversal", "interpretation"], repeatable: ["action"], endings: ["judgment", "ambiguity"] },
  hymn: { required: ["ritual"], optional: ["witness", "judgment"], repeatable: ["ritual"], endings: ["judgment", "colophon"] },
  lament: { required: ["lament"], optional: ["witness", "ambiguity"], repeatable: ["lament"], endings: ["ambiguity", "colophon"] },
  commentary: { required: ["interpretation"], optional: ["witness", "correction"], repeatable: ["interpretation"], endings: ["judgment", "ambiguity"] },
  dream: { required: ["ambiguity"], optional: ["witness", "reversal"], repeatable: ["ambiguity"], endings: ["prophecy", "ambiguity"] },
  prophecy: { required: ["prophecy"], optional: ["witness", "reversal"], repeatable: ["prophecy"], endings: ["judgment", "ambiguity"] },
  myth: { required: ["opening", "action", "consequence"], optional: ["setting", "witness", "reversal", "ambiguity"], repeatable: ["action", "witness"], endings: ["judgment", "ambiguity", "colophon"] },
};
export function narrativePlanFor(family: DocumentFamily): NarrativePlanTemplate {
  return familyNarrativePlans[family] ?? defaultNarrativePlan;
}
export function selectPassageProfile(rng: Rng): PassageProfile {
  return weightedPick(rng, profiles.map((value) => ({ value, weight: value.weight })));
}

function roleFor(block: ManuscriptBlock, index: number, length: number): NarrativeRole {
  if (block.type === "colophon") return "colophon";
  if (block.type === "quotation") return "witness";
  if (block.type === "verse") return "lament";
  if (index === 0) return "opening";
  if (index === length - 1) return "judgment";
  return index % 3 === 0 ? "consequence" : index % 2 === 0 ? "witness" : "action";
}

function blockWords(block: ManuscriptBlock): number {
  if (block.type === "paragraph" || block.type === "rubric" || block.type === "quotation" || block.type === "colophon") return block.text.split(/\s+/).length;
  if (block.type === "verse") return block.lines.join(" ").split(/\s+/).length;
  if (block.type === "list") return block.items.reduce((n, item) => n + item.text.split(/\s+/).length, 0);
  return 0;
}

export function shapePassage(blocks: readonly ManuscriptBlock[], profile: PassageProfile, rng: Rng): ManuscriptBlock[] {
  const desired = rng.int(profile.blockRange[0], profile.blockRange[1]);
  if (blocks.length <= desired) return [...blocks];
  const structural = blocks.filter((b) => b.type !== "colophon");
  const keep = new Set<string>();
  if (structural[0]) keep.add(structural[0].id);
  if (profile.name !== "fragment" && structural[1]) keep.add(structural[1].id);
  const candidates = structural.slice(profile.name === "fragment" ? 1 : 2);
  while (keep.size < Math.min(desired, structural.length) && candidates.length) {
    const picked = rng.pick(candidates); keep.add(picked.id);
    candidates.splice(candidates.indexOf(picked), 1);
  }
  if (!rng.chance(profile.abruptEnding)) {
    const ending = [...blocks].reverse().find((b) => b.type === "colophon");
    if (ending && keep.size < desired) keep.add(ending.id);
  }
  return blocks.filter((b) => keep.has(b.id));
}

function bindings(world: FolioWorld, rng: Rng): Record<SemanticToken, string> {
  return {
    "<RULER>": world.ruler.displayName, "<NARRATOR>": world.narrator.displayName,
    "<SCRIBE>": world.scribes[0].displayName, "<PERSON>": rng.pick([world.narrator, world.ruler, ...world.scribes]).displayName,
    "<ROLE_A>": "lamp keeper", "<ROLE_B>": "judge", "<PLACE>": world.primaryPlace.displayName,
    "<INSTITUTION>": world.institutions[0].displayName, "<MANUSCRIPT>": world.manuscripts[0].displayName,
    "<RELIC>": world.relics[0].displayName, "<OBJECT>": world.relics[0].object,
    "<RITUAL>": world.ritualTerms[0], "<MOTIF>": world.motifPalette[0],
    "<DISPUTE_PARTY_A>": world.activeDispute.partyA, "<DISPUTE_PARTY_B>": world.activeDispute.partyB,
    "<CLAIM_A>": world.activeDispute.claimA, "<CLAIM_B>": world.activeDispute.claimB,
    "<EVIDENCE>": world.activeDispute.evidence, "<STAKES>": world.activeDispute.stakes,
    "<TURN>": "the third turning", "<PRESSURE>": world.activeDispute.pressure ?? "the winter debt",
  };
}
export function bindSemanticTokens(text: string, world: FolioWorld, rng: Rng): string {
  const values = bindings(world, rng); let output = text;
  for (const [token, value] of Object.entries(values)) output = output.replaceAll(token, value);
  return cleanText(output);
}

export function rejectCandidate(text: string, maxTokens = 52): string[] {
  const reasons: string[] = []; const words = text.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) ?? [];
  if (!/[A-Za-z]/.test(text)) reasons.push("no alphabetic content");
  if (/<[A-Z_]+>/.test(text)) reasons.push("unresolved placeholder");
  if (/\b([A-Za-z]+)\s+\1\b/i.test(text)) reasons.push("adjacent repetition");
  if (words.length > maxTokens) reasons.push("token budget");
  if ((text.match(/;/g) ?? []).length > 2) reasons.push("semicolon chain");
  if ((text.match(/[“”"]/g) ?? []).length % 2) reasons.push("unmatched quotation");
  if (/\b(?:the \w+ ){2}the \w+/i.test(text)) reasons.push("short cycle");
  const trigrams = words.slice(0, -2).map((_, index) =>
    words.slice(index, index + 3).join(" ").toLowerCase(),
  );
  const trigramPositions = new Map<string, number[]>();
  trigrams.forEach((trigram, index) => {
    const positions = trigramPositions.get(trigram) ?? [];
    positions.push(index);
    trigramPositions.set(trigram, positions);
  });
  const cycling = [...trigramPositions.values()].some((positions) =>
    positions.some((position, index) => {
      const firstGap = positions[index + 1] - position;
      const secondGap = positions[index + 2] - positions[index + 1];
      return firstGap > 0 && firstGap <= 8 && firstGap === secondGap;
    }),
  );
  const fourgrams = words.slice(0, -3).map((_, index) =>
    words.slice(index, index + 4).join(" ").toLowerCase(),
  );
  const fourgramPositions = new Map<string, number>();
  const echoed = fourgrams.some((fourgram, index) => {
    const previous = fourgramPositions.get(fourgram);
    fourgramPositions.set(fourgram, index);
    return previous !== undefined && index - previous <= 8;
  });
  if (cycling || echoed) reasons.push("repeated n-gram");
  if (!/[.!?][”’"']?$/.test(text)) reasons.push("incomplete");
  return reasons;
}

function similarity(a: string, b: string): number {
  const left = new Set(tokenize(a).map((v) => v.toLowerCase())); const right = new Set(tokenize(b).map((v) => v.toLowerCase()));
  const shared = [...left].filter((v) => right.has(v)).length; return shared / Math.max(1, new Set([...left, ...right]).size);
}

export interface RealizationResult { text: string; mode: "authored" | "compositional" | "markov" | "hybrid"; corpusKey?: string; sourceIds: readonly string[]; rejected: string[]; fallback: boolean }
export function realizeText(authored: string, family: DocumentFamily, role: NarrativeRole, world: FolioWorld, rng: Rng): RealizationResult {
  const mode = weightedPick(rng, [{ weight: 45, value: "authored" as const }, { weight: 30, value: "compositional" as const }, { weight: 20, value: "markov" as const }, { weight: 5, value: "hybrid" as const }]);
  if (mode === "authored") return { text: authored, mode, sourceIds: [], rejected: [], fallback: false };
  const exact = proseCorpus.filter((e) => e.family === family && e.role === role);
  const global = proseCorpus.filter((e) => e.family === "global" && e.role === role);
  let pool = exact;
  if (pool.length < 2) pool = [...exact, ...global];
  if (pool.length < 2) {
    const seen = new Set(pool.map((value) => value.id));
    pool = [...pool, ...proseCorpus.filter((value) => value.role === role && !seen.has(value.id))];
  }
  if (!pool.length) return { text: authored, mode: "authored", sourceIds: [], rejected: ["empty corpus"], fallback: true };
  if (mode === "compositional") {
    const directPool = pool.filter(isDirectOutputEntry);
    if (!directPool.length) return { text: authored, mode: "authored", sourceIds: [], rejected: ["no direct-output atoms"], fallback: true };
    const picked = rng.pick(directPool); return { text: sentence(bindSemanticTokens(picked.text, world, rng)), mode, corpusKey: `${family}:${role}`, sourceIds: [picked.id], rejected: [], fallback: false };
  }
  const authoredEntry: CorpusEntry = { ...pool[0], id: `authored:${family}:${role}`, family, text: authored, requiredSlots: [], optionalSlots: [], weight: 2 };
  const model = trainMarkov([...pool, authoredEntry], 2); const rejected: string[] = [];
  let best: { text: string; score: number } | undefined;
  for (let index = 0; index < 6; index += 1) {
    const raw = generateMarkov(model, rng.fork(`markov:${role}:candidate:${index}`), { minTokens: 6, maxTokens: 52 });
    if (!raw) { rejected.push("dead end"); continue; }
    const candidate = sentence(bindSemanticTokens(raw, world, rng.fork(`binding:${index}`)));
    const reasons = rejectCandidate(candidate); if (reasons.length) { rejected.push(...reasons); continue; }
    const novelty = 1 - similarity(candidate, authored); if (novelty < .12) { rejected.push("source similarity"); continue; }
    const score = novelty * 4 - Math.abs(tokenize(candidate).length - 22) / 22;
    if (!best || score > best.score) best = { text: candidate, score };
  }
  const sourceIds = pool.map((value) => value.id);
  if (!best) return { text: authored, mode: "authored", corpusKey: `${family}:${role}`, sourceIds, rejected, fallback: true };
  if (mode === "hybrid") {
    const opening = authored.split(/(?<=[.!?])\s+/)[0];
    const hybrid = `${opening} ${best.text}`;
    const hybridReasons = rejectCandidate(hybrid);
    if (hybridReasons.length)
      return { text: authored, mode: "authored", corpusKey: `${family}:${role}`, sourceIds, rejected: [...rejected, ...hybridReasons], fallback: true };
    return { text: hybrid, mode, corpusKey: `${family}:${role}`, sourceIds, rejected, fallback: false };
  }
  return { text: best.text, mode, corpusKey: `${family}:${role}`, sourceIds, rejected, fallback: false };
}

const annotationLimits: Record<AnnotationEntry["kind"], [number, number]> = {
  "canonical-addition": [3, 12], correction: [2, 12], dissent: [3, 15], complaint: [2, 10],
  "witness-note": [4, 16], variant: [4, 16], reconstruction: [5, 22], colophon: [5, 36],
};
export function shortenAtBoundary(text: string, maxWords: number): { text: string; shortened: boolean } {
  const words = text.trim().split(/\s+/); if (words.length <= maxWords) return { text, shortened: false };
  const clauses = text.split(/(?<=[,;:.!?])\s+/); while (clauses.length > 1 && clauses.join(" ").split(/\s+/).length > maxWords) clauses.pop();
  const candidate = clauses.join(" "); if (candidate && candidate.split(/\s+/).length <= maxWords) return { text: sentence(candidate), shortened: true };
  return { text: sentence(words.slice(0, maxWords).join(" ")), shortened: true };
}
export function realizeAnnotation(note: AnnotationEntry, world: FolioWorld, rng: Rng): { note: AnnotationEntry; shortened: boolean } {
  const pool = annotationCorpus.filter((e) => e.annotationKind === note.kind);
  const limits = annotationLimits[note.kind]; let value = note.text;
  if (pool.length && rng.chance(.72)) value = bindSemanticTokens(rng.pick(pool).text, world, rng);
  const shortened = shortenAtBoundary(sentence(value), limits[1]);
  return { note: { ...note, text: shortened.text }, shortened: shortened.shortened };
}

export function realizeBlocks(blocks: readonly ManuscriptBlock[], family: DocumentFamily, world: FolioWorld, rng: Rng, trace: string[]): ManuscriptBlock[] {
  const seen = new Set<string>();
  return blocks.map((block, index) => {
    if (block.type !== "paragraph" && block.type !== "quotation" && block.type !== "colophon") return block;
    const role = roleFor(block, index, blocks.length); const result = realizeText(block.text, family, role, world, rng.fork(`realization:${block.id}`));
    const normalized = sentence(result.text);
    if (seen.has(normalized)) {
      trace.push(`realization ${block.id} -> authored; duplicate candidate rejected; fallback=true`);
      const fallbackText = sentence(block.text);
      seen.add(fallbackText);
      return { ...block, text: fallbackText };
    }
    seen.add(normalized);
    trace.push(`realization ${block.id} -> ${result.mode}; role=${role}; corpus=${result.corpusKey ?? "authored"}; sources=${result.sourceIds.join(",") || "authored"}; candidates=6; rejected=${result.rejected.length}; fallback=${result.fallback}`);
    return { ...block, text: normalized };
  });
}

export function proseWordCount(blocks: readonly ManuscriptBlock[]): number { return blocks.reduce((sum, block) => sum + blockWords(block), 0); }
