import { families } from "../content/canon/world";
import { sigilRoles } from "./sigils";
import { generateFolio } from "./generate";
import type { GeneratedFolio, ManuscriptBlock } from "./model";
import { passesPhonotactics } from "../content/language";
import { validateScene } from "../content/scenes/validation";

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
  primaryWordCountsByFamily: Record<string, number[]>;
  anomalyWordCounts: number[];
  unresolvedTokenCount: number;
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

function isCommentaryParagraph(
  block: ManuscriptBlock,
): block is Extract<ManuscriptBlock, { type: "paragraph" }> {
  return block.type === "paragraph" && block.layer === "commentary";
}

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

function primaryText(block: ManuscriptBlock): string {
  if (block.type === "paragraph" && block.layer === "commentary") return "";
  if (block.type === "paragraph")
    return [
      block.text,
      ...(block.additions ?? []).map((addition) => addition.text),
    ].join(" ");
  if (block.type === "quotation") return block.text;
  if (block.type === "verse") return [block.lines.join(" "), block.refrain ?? ""].join(" ");
  if (block.type === "list") return block.items.map((item) => item.text).join(" ");
  if (block.type === "genealogy")
    return block.people.map((person) => `${person.name} ${person.title ?? ""}`).join(" ");
  return "";
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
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
  const failures: string[] = [];
  const personalNames = new Set<string>();
  const places = new Set<string>();
  const manuscripts = new Set<string>();
  const firstSentences = new Set<string>();
  const paragraphCounts = new Map<string, number>();
  const familyVariants: Record<string, Record<string, number>> = {};
  const blockSequences: Record<string, Record<string, number>> = {};
  const structuralSignatures = new Map<string, number>();
  const primaryWordCountsByFamily: Record<string, number[]> = {};
  const anomalyWordCounts: number[] = [];
  let unresolvedTokenCount = 0;
  let totalBlocks = 0;
  let totalAnnotations = 0;
  for (let i = 0; i < count; i += 1) {
    const folio = generateFolio(
      `validation-${i}`,
      families[i % families.length],
    );
    const text = folio.blocks.map(blockText).join(" ");
    const primaryWords = countWords(folio.blocks.map(primaryText).join(" "));
    const manuscriptBodyWords = countWords(
      folio.blocks
        .filter((block) => block.type !== "colophon" && block.type !== "illustration")
        .map(blockText)
        .join(" "),
    );
    primaryWordCountsByFamily[folio.metadata.family] ??= [];
    primaryWordCountsByFamily[folio.metadata.family].push(primaryWords);
    for (const anomaly of folio.anomalies)
      anomalyWordCounts.push(countWords(anomaly.description));
    const sceneResult = validateScene(folio.scene);
    for (const failure of sceneResult.failures)
      failures.push(`${i}: scene ${failure}`);
    if (folio.metadata.family === "chronicle") {
      if (
        folio.scene.premise.chronicleMode !== "royal-life" &&
        folio.scene.premise.chronicleMode !== "heroic-battle"
      )
        failures.push(`${i}: chronicle outside royal/battle scope`);
      if (
        !folio.scene.events.some((event) =>
          ["accession", "decree", "campaign", "siege", "battle", "burial"].includes(
            event.type,
          ),
        )
      )
        failures.push(`${i}: chronicle lacks consequential royal/military event`);
    }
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
    const variant =
      folio.trace[0]?.replace("family variant -> ", "") ?? "unknown";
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
    if (/#\w+#|{{|}}|undefined|null|NaN|\[object Object\]/.test(text)) {
      unresolvedTokenCount += 1;
      failures.push(`${i}: unresolved or unsafe token`);
    }
    const internalSceneIds = [
      folio.scene.id,
      ...folio.scene.participants.map((item) => item.id),
      ...folio.scene.events.map((item) => item.id),
      ...folio.scene.objects.map((item) => item.id),
      ...folio.scene.claims.map((item) => item.id),
      ...folio.scene.motifs.map((item) => item.id),
    ];
    if (internalSceneIds.some((id) => text.includes(id)))
      failures.push(`${i}: exposed internal scene id`);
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
    const totalWords = text.split(/\s+/).filter(Boolean).length;
    if (totalWords < 1 || totalWords > 1050)
      failures.push(`${i}: word count ${totalWords}`);
    const commentaryBlocks = folio.blocks.filter(isCommentaryParagraph);
    for (const block of commentaryBlocks) {
      if (!/\bcomments:/.test(block.text))
        failures.push(`${i}: unattributed commentary block ${block.id}`);
    }
    const longestAnomaly = Math.max(
      0,
      ...folio.anomalies.map((anomaly) => countWords(anomaly.description)),
    );
    if (longestAnomaly > 65)
      failures.push(`${i}: long scribal anomaly ${longestAnomaly}`);
    if (manuscriptBodyWords > 0 && longestAnomaly >= manuscriptBodyWords)
      failures.push(`${i}: scribal anomaly not shorter than manuscript body`);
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
    const paragraphs = folio.blocks
      .filter((block) => block.type === "paragraph")
      .map((block) => block.text);
    if (paragraphs[0]) firstSentences.add(paragraphs[0].split(/[.!?]/)[0]);
    for (const paragraph of paragraphs)
      paragraphCounts.set(paragraph, (paragraphCounts.get(paragraph) ?? 0) + 1);
    if (new Set(paragraphs).size !== paragraphs.length)
      failures.push(`${i}: repeated exact paragraph`);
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
    primaryWordCountsByFamily,
    anomalyWordCounts,
    unresolvedTokenCount,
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
