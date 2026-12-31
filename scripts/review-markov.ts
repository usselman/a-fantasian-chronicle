import { families } from "../src/content/canon/world";
import {
  annotationCorpus,
  annotationModules,
  auditCorpus,
  proseCorpus,
  proseModules,
} from "../src/content/corpus";
import { generateFolio } from "../src/generation/generate";
import type { ManuscriptBlock } from "../src/generation/model";

const countIndex = process.argv.indexOf("--count");
const count = countIndex >= 0 ? Number(process.argv[countIndex + 1]) : 2;
const coverage = process.argv.includes("--coverage");

const blockText = (block: ManuscriptBlock): string => {
  if (block.type === "paragraph" || block.type === "rubric" || block.type === "quotation" || block.type === "colophon") return block.text;
  if (block.type === "verse") return [...block.lines, block.refrain].filter(Boolean).join(" / ");
  if (block.type === "list") return block.items.map((item) => item.text).join(" | ");
  if (block.type === "genealogy") return block.people.map((person) => person.name).join(" -> ");
  if (block.type === "lacuna") return `[${block.estimatedLines} lines lost: ${block.reason}]`;
  return `[illustration: ${block.caption}]`;
};

const countBy = <T>(values: readonly T[], key: (value: T) => string): Record<string, number> => {
  const result: Record<string, number> = {};
  for (const value of values) result[key(value)] = (result[key(value)] ?? 0) + 1;
  return Object.fromEntries(Object.entries(result).sort(([left], [right]) => left.localeCompare(right)));
};

const tagCounts: Record<string, number> = {};
for (const value of proseCorpus)
  for (const tag of value.tags) tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;

if (coverage) {
  const audit = auditCorpus([...proseCorpus, ...annotationCorpus]);
  const familyRoles = countBy(proseCorpus, (entry) => `${entry.family}:${entry.role}`);
  console.log(JSON.stringify({
    proseAtoms: proseCorpus.length,
    annotationAtoms: annotationCorpus.length,
    registeredProseModules: Object.fromEntries(Object.entries(proseModules).map(([name, values]) => [name, values.length])),
    registeredAnnotationModules: Object.fromEntries(Object.entries(annotationModules).map(([name, values]) => [name, values.length])),
    byFamily: countBy(proseCorpus, (entry) => entry.family),
    byRole: countBy(proseCorpus, (entry) => entry.role),
    byForm: countBy(proseCorpus, (entry) => entry.form),
    byAnnotationKind: countBy(annotationCorpus, (entry) => entry.annotationKind ?? "none"),
    byTag: Object.fromEntries(Object.entries(tagCounts).sort(([left], [right]) => left.localeCompare(right))),
    undertrainedPools: Object.entries(familyRoles).filter(([, amount]) => amount < 3).map(([key, amount]) => `${key}:${amount}`),
    errors: audit.errors,
    nearDuplicateWarnings: audit.warnings,
  }, null, 2));
}

for (const family of families) {
  for (let index = 0; index < count; index += 1) {
    const seed = `markov-review-${family}-${index}`;
    const folio = generateFolio(seed, family);
    const profile = folio.trace.find((line) => line.startsWith("passage profile"));
    const variant = folio.trace.find((line) => line.startsWith("family variant"));
    const words = folio.trace.find((line) => line.startsWith("words ->"));
    console.log(`\n=== seed=${seed} / family=${family} / ${variant} / ${profile} / ${words} ===`);
    console.log(`sequence: ${folio.blocks.map((block) => block.type).join(" > ")}`);
    for (const block of folio.blocks) {
      const realization = folio.trace.find((line) => line.startsWith(`realization ${block.id} `));
      console.log(`[${block.id}:${block.type}]${realization ? ` ${realization}` : ""}\n${blockText(block)}`);
    }
    if (folio.annotations.length) console.log(`annotations: ${folio.annotations.map((note) => `${note.kind}:${note.text}`).join(" | ")}`);
    const fallbacks = folio.trace.filter((line) => line.includes("fallback=true"));
    if (fallbacks.length) console.log(`fallbacks: ${fallbacks.join(" | ")}`);
    const malformed = folio.blocks.map(blockText).filter((text) => /<[A-Z_]+>|\b([A-Za-z]+)\s+\1\b/i.test(text));
    const warnings = [...folio.warnings, ...malformed.map((text) => `malformed:${text}`)];
    if (warnings.length) console.log(`warnings: ${warnings.join(" | ")}`);
  }
}
