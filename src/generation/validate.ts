import { families } from "../content/canon/world";
import { sigilRoles } from "./sigils";
import { generateFolio } from "./generate";
import type { GeneratedFolio, ManuscriptBlock } from "./model";
import { passesPhonotactics } from "../content/language";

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
      return [block.lines.join(" "), block.refrain ?? ""].join(" ");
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
    const variant =
      folio.trace[0]?.replace("family variant -> ", "") ?? "unknown";
    familyVariants[folio.metadata.family] ??= {};
    familyVariants[folio.metadata.family][variant] =
      (familyVariants[folio.metadata.family][variant] ?? 0) + 1;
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
    if (wordCount < 70 || wordCount > 1050)
      failures.push(`${i}: word count ${wordCount}`);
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
  if (repeatedParagraphs.length > Math.max(12, count * 0.05))
    failures.push(
      `global: repeated paragraph count ${repeatedParagraphs.length}`,
    );
  for (const family of families) {
    if (Object.keys(familyVariants[family] ?? {}).length < 4)
      failures.push(`global: low variant diversity ${family}`);
  }
  const metrics = {
    uniquePersonalNames: personalNames.size,
    uniquePlaces: places.size,
    uniqueManuscripts: manuscripts.size,
    uniqueFirstSentences: firstSentences.size,
    uniqueParagraphs: paragraphCounts.size,
    familyVariants,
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
