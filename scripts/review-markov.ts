import { families } from "../src/content/canon/world";
import { generateFolio } from "../src/generation/generate";
import type { ManuscriptBlock } from "../src/generation/model";

const countIndex = process.argv.indexOf("--count");
const count = countIndex >= 0 ? Number(process.argv[countIndex + 1]) : 2;
const text = (block: ManuscriptBlock): string => {
  if (block.type === "paragraph" || block.type === "rubric" || block.type === "quotation" || block.type === "colophon") return block.text;
  if (block.type === "verse") return block.lines.join(" / ");
  if (block.type === "list") return block.items.map((item) => item.text).join(" | ");
  if (block.type === "genealogy") return block.people.map((p) => p.name).join(" -> ");
  if (block.type === "lacuna") return `[${block.estimatedLines} lines lost: ${block.reason}]`;
  return `[illustration: ${block.caption}]`;
};

for (const family of families) for (let index = 0; index < count; index += 1) {
  const folio = generateFolio(`markov-review-${family}-${index}`, family);
  const profile = folio.trace.find((line) => line.startsWith("passage profile"));
  const wordTarget = folio.trace.find((line) => line.startsWith("word target"));
  console.log(`\n=== ${family} / ${folio.trace.find((line) => line.startsWith("family variant"))} / ${profile} / ${wordTarget} ===`);
  console.log(`sequence: ${folio.blocks.map((block) => block.type).join(" > ")}`);
  for (const block of folio.blocks) console.log(`[${block.id}:${block.type}] ${text(block)}`);
  const modes = folio.trace.filter((line) => line.startsWith("realization "));
  console.log(`realizations: ${modes.join(" | ") || "authored structural blocks"}`);
  if (folio.annotations.length) console.log(`annotations: ${folio.annotations.map((note) => `${note.kind}: ${note.text}`).join(" | ")}`);
  if (folio.warnings.length) console.log(`warnings: ${folio.warnings.join(" | ")}`);
}
