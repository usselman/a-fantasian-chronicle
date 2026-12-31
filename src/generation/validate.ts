import { families } from "../content/canon/world";
import { sigilRoles } from "./sigils";
import { generateFolio } from "./generate";
import type { GeneratedFolio, ManuscriptBlock } from "./model";
import { passesPhonotactics } from "../content/language";
import { annotationCorpus, proseCorpus, validateCorpus } from "../content/corpus";
import { proseWordCount, rejectCandidate } from "./realization";

export interface ValidationResult {
  checked: number;
  failures: string[];
  metrics: DiversityMetrics;
}

export interface DiversityMetrics {
  uniquePersonalNames: number;
  uniquePlaces: number;
  uniqueManuscripts: number;
  uniqueFirstSentences: number;
  uniqueParagraphs: number;
  familyVariants: Record<string, Record<string, number>>;
  blockSequences: Record<string, Record<string, number>>;
  structuralSignatures: Record<string, number>;
  averageBlocks: number;
  averageAnnotations: number;
  repeatedParagraphs: string[];
}

const bannedVisible = [
  "Later hand:",
  "Judgment:",
  "Green hand:",
  "Dubious:",
  "Habitat:",
  "Use:",
  "Sign:",
  "Reliability:",
  "copied by",
];

function blockText(block: ManuscriptBlock): string {
  switch (block.type) {
    case "paragraph":
      return [
        block.text,
        ...(block.additions ?? []).map((addition) => addition.text),
      ].join(" ");
    case "rubric":
      return block.text;
    case "quotation":
      return `${block.speaker} ${block.text}`;
    case "verse":
      return [block.lines.join(" "), block.refrain ?? ""]
        .filter(Boolean)
        .join(" ");
    case "list":
      return block.items.map((item) => item.text).join(" ");
    case "genealogy":
      return block.people.map((person) => person.name).join(" ");
    case "lacuna":
      return block.reason;
    case "illustration":
      return block.caption;
    case "colophon":
      return `${block.text} ${block.signature}`;
    default: {
      const neverBlock: never = block;
      return JSON.stringify(neverBlock);
    }
  }
}

function proseSentences(block: ManuscriptBlock): string[] {
  switch (block.type) {
    case "paragraph":
      return [block.text, ...(block.additions ?? []).map((a) => a.text)];
    case "quotation":
      return [block.text];
    case "verse":
      return block.lines;
    case "list":
      return block.items.map((item) => item.text);
    case "colophon":
      return [block.text];
    default:
      return [];
  }
}

function anchors(folio: GeneratedFolio): Set<string> {
  const out = new Set<string>();
  for (const block of folio.blocks) {
    if ("anchors" in block)
      for (const anchor of block.anchors ?? []) out.add(anchor.id);
  }
  return out;
}

export function validateSeeds(count: number): ValidationResult {
  const failures: string[] = validateCorpus([...proseCorpus, ...annotationCorpus]);
  const personalNames = new Set<string>();
  const places = new Set<string>();
  const manuscripts = new Set<string>();
  const firstSentences = new Set<string>();
  const paragraphCounts = new Map<string, number>();
  const familyVariants: Record<string, Record<string, number>> = {};
  const blockSequences: Record<string, Record<string, number>> = {};
  const structuralSignatures = new Map<string, number>();
  let totalBlocks = 0;
  let totalAnnotations = 0;
  for (let i = 0; i < count; i += 1) {
    const folio = generateFolio(
      `validation-${i}`,
      families[i % families.length],
    );
    const text = folio.blocks.map(blockText).join(" ");
    totalBlocks += folio.blocks.length;
    totalAnnotations += folio.annotations.length;
    personalNames.add(folio.world.narrator.displayName);
    personalNames.add(folio.world.ruler.displayName);
    for (const scribe of folio.world.scribes)
      personalNames.add(scribe.displayName);
    places.add(folio.world.primaryPlace.displayName);
    for (const place of folio.world.nearbyPlaces) places.add(place.displayName);
    for (const manuscript of folio.world.manuscripts)
      manuscripts.add(manuscript.displayName);
    const variant = folio.variant;
    familyVariants[folio.metadata.family] ??= {};
    familyVariants[folio.metadata.family][variant] =
      (familyVariants[folio.metadata.family][variant] ?? 0) + 1;
    const blockSequence = folio.blocks.map((block) => block.type).join(">");
    blockSequences[folio.metadata.family] ??= {};
    blockSequences[folio.metadata.family][blockSequence] =
      (blockSequences[folio.metadata.family][blockSequence] ?? 0) + 1;
    const movementSignature = `${folio.metadata.family}|${variant}|${blockSequence}|anchors:${folio.annotations.length}|lists:${folio.blocks.filter((block) => block.type === "list").length}|quotes:${folio.blocks.filter((block) => block.type === "quotation").length}|lacunae:${folio.blocks.filter((block) => block.type === "lacuna").length}`;
    structuralSignatures.set(
      movementSignature,
      (structuralSignatures.get(movementSignature) ?? 0) + 1,
    );
    if (folio.blocks.length === 0 || text.trim().length === 0)
      failures.push(`${i}: empty folio`);
    if (/#\w+#|{{|}}|undefined|null|NaN|\[object Object\]/.test(text))
      failures.push(`${i}: unresolved or unsafe token`);
    for (const prefix of bannedVisible)
      if (text.includes(prefix)) failures.push(`${i}: modern prefix ${prefix}`);
    const blockIds = new Set(folio.blocks.map((b) => b.id));
    if (blockIds.size !== folio.blocks.length)
      failures.push(`${i}: duplicate block ids`);
    const annotationIds = new Set(folio.annotations.map((a) => a.id));
    if (annotationIds.size !== folio.annotations.length)
      failures.push(`${i}: duplicate annotation ids`);
    const handIds = new Set(folio.hands.map((hand) => hand.id));
    const anchorIds = anchors(folio);
    for (const annotation of folio.annotations) {
      if (!handIds.has(annotation.handId))
        failures.push(`${i}: invalid hand ${annotation.handId}`);
      if (!sigilRoles.includes(annotation.sigilRole))
        failures.push(`${i}: invalid sigil ${annotation.sigilRole}`);
      if (
        annotation.placement === "footnote" &&
        (!annotation.anchorId || !anchorIds.has(annotation.anchorId))
      )
        failures.push(`${i}: orphan footnote ${annotation.id}`);
      if (
        annotation.placement === "inline" &&
        annotation.canonicalStatus !== "accepted-interpolation"
      )
        failures.push(`${i}: inline noncanonical annotation ${annotation.id}`);
      if (annotation.text.trim().length === 0)
        failures.push(`${i}: empty annotation ${annotation.id}`);
    }
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const body = folio.blocks.filter(b => b.type !== "colophon" && b.type !== "rubric");
    if (proseWordCount(body) < 70 || wordCount > 1050)
      failures.push(`${i}: word count ${wordCount}`);
    if (/\s{2,}/.test(text)) failures.push(`${i}: doubled space`);
    if (/[.!?]{2,}/.test(text)) failures.push(`${i}: doubled punctuation`);
    if (/,\s*[.!?]/.test(text)) failures.push(`${i}: orphan comma`);
    if (/\ba [aeiou]/i.test(text)) failures.push(`${i}: article a/an`);
    if (/\ban [bcdfghjklmnpqrstvwxyz]/i.test(text))
      failures.push(`${i}: article an/a`);
    for (const sentence of folio.blocks
      .flatMap(proseSentences)
      .flatMap((part) => part.split(/(?<=[.!?])\s+/))) {
      const trimmed = sentence.trim();
      if (!trimmed || /^[0-9]+\.|^\{/.test(trimmed)) continue;
      const first = trimmed.match(/[A-Za-z]/)?.[0];
      if (first && first !== first.toUpperCase())
        failures.push(`${i}: lowercase sentence start ${trimmed.slice(0, 48)}`);
    }
    if (
      !folio.pageArt.backgroundSeed ||
      !folio.pageArt.borderSeed ||
      !folio.pageArt.cornerSeed
    )
      failures.push(`${i}: missing art layers`);
    if (folio.pageArt.palette.length < 4)
      failures.push(`${i}: invalid palette`);
    if (Object.keys(folio.sigils).length !== sigilRoles.length)
      failures.push(`${i}: missing sigils`);
    const filigreeIds = new Set(folio.filigree.map((spec) => spec.id));
    if (filigreeIds.size !== folio.filigree.length)
      failures.push(`${i}: duplicate filigree ids`);
    if (folio.filigree.length > 3)
      failures.push(`${i}: excessive filigree count`);
    for (const spec of folio.filigree) {
      if (spec.palette.length < 2 || spec.logicalWidth < 12 || spec.logicalHeight < 12)
        failures.push(`${i}: invalid filigree spec ${spec.id}`);
      if (spec.targetBlockId && !blockIds.has(spec.targetBlockId))
        failures.push(`${i}: invalid filigree target ${spec.id}`);
      if (spec.textMatch && spec.targetBlockId) {
        const target = folio.blocks.find((block) => block.id === spec.targetBlockId);
        if (!target || !blockText(target).includes(spec.textMatch))
          failures.push(`${i}: missing filigree text ${spec.id}`);
      }
    }
    const paragraphs = folio.blocks
      .filter((block) => block.type === "paragraph")
      .map((block) => block.text);
    if (paragraphs[0]) firstSentences.add(paragraphs[0].split(/[.!?]/)[0]);
    for (const paragraph of paragraphs)
      paragraphCounts.set(paragraph, (paragraphCounts.get(paragraph) ?? 0) + 1);
    if (new Set(paragraphs).size !== paragraphs.length)
      failures.push(`${i}: repeated exact paragraph`);
    const exactProse = folio.blocks
      .filter((block) => block.type === "paragraph" || block.type === "quotation")
      .flatMap(proseSentences);
    if (new Set(exactProse).size !== exactProse.length)
      failures.push(`${i}: repeated exact prose block`);
    for (const block of folio.blocks.filter((value) => value.type === "paragraph")) {
      const generated = folio.trace.some((line) =>
        line.startsWith(`realization ${block.id} -> markov`) ||
        line.startsWith(`realization ${block.id} -> hybrid`),
      );
      for (const reason of rejectCandidate(block.text, 220)) {
        if (reason === "repeated n-gram" && !generated) continue;
        failures.push(`${i}: paragraph ${reason}`);
      }
    }
    const entityIds = [
      folio.world.primaryPlace.id,
      ...folio.world.nearbyPlaces.map((place) => place.id),
      folio.world.narrator.id,
      folio.world.ruler.id,
      ...folio.world.scribes.map((scribe) => scribe.id),
      ...folio.world.institutions.map((institution) => institution.id),
      ...folio.world.manuscripts.map((manuscript) => manuscript.id),
      ...folio.world.relics.map((relic) => relic.id),
    ];
    if (new Set(entityIds).size !== entityIds.length)
      failures.push(`${i}: duplicate entity ids`);
    for (const name of personalNames) {
      if (name.length > 80) failures.push(`${i}: generated name too long`);
    }
    for (const root of [
      folio.world.primaryPlace.root,
      ...folio.world.nearbyPlaces.map((place) => place.root),
    ]) {
      if (!passesPhonotactics(root, folio.world.phonology))
        failures.push(`${i}: root failed phonotactics ${root}`);
    }
  }
  const repeatedParagraphs = [...paragraphCounts.entries()]
    .filter(([, repeats]) => repeats > Math.max(2, count * 0.002))
    .map(([paragraph]) => paragraph);
  if (count >= 1000 && repeatedParagraphs.length > Math.max(12, count * 0.05))
    failures.push(
      `global: repeated paragraph count ${repeatedParagraphs.length}`,
    );
  for (const family of families) {
    if (Object.keys(familyVariants[family] ?? {}).length < 4)
      failures.push(`global: low variant diversity ${family}`);
    if (count >= 1000 && Object.keys(blockSequences[family] ?? {}).length < 3)
      failures.push(`global: low block-sequence diversity ${family}`);
  }
  if (count >= 1000 && structuralSignatures.size < families.length * 4)
    failures.push(
      `global: low structural signature diversity ${structuralSignatures.size}`,
    );
  const metrics = {
    uniquePersonalNames: personalNames.size,
    uniquePlaces: places.size,
    uniqueManuscripts: manuscripts.size,
    uniqueFirstSentences: firstSentences.size,
    uniqueParagraphs: paragraphCounts.size,
    familyVariants,
    blockSequences,
    structuralSignatures: Object.fromEntries(structuralSignatures),
    averageBlocks: totalBlocks / count,
    averageAnnotations: totalAnnotations / count,
    repeatedParagraphs: repeatedParagraphs.slice(0, 12),
  };
  if (metrics.uniquePersonalNames < count * 0.8)
    failures.push(
      `global: low personal-name diversity ${metrics.uniquePersonalNames}`,
    );
  if (metrics.uniquePlaces < count * 0.75)
    failures.push(`global: low place-name diversity ${metrics.uniquePlaces}`);
  if (metrics.uniqueManuscripts < count * 0.7)
    failures.push(
      `global: low manuscript-title diversity ${metrics.uniqueManuscripts}`,
    );
  return { checked: count, failures, metrics };
}
