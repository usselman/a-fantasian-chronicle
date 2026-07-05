import { families } from "../src/content/canon/world";
import { generateFolio } from "../src/generation/generate";
import type { DocumentFamily, ManuscriptBlock } from "../src/generation/model";

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2)
  args.set(process.argv[i], process.argv[i + 1]);
const seed = args.get("--seed") ?? "sample-1";
const count = Number(args.get("--count") ?? "1");
const family = args.get("--family") as DocumentFamily | undefined;
const json = args.get("--format") === "json";

function printBlock(block: ManuscriptBlock): void {
  if (block.type === "paragraph")
    console.log(
      [
        block.text,
        ...(block.additions ?? []).map((a) => `{${a.sigilRole}} ${a.text}`),
      ].join(" "),
    );
  if (block.type === "rubric")
    console.log(`{${block.sigilRole ?? "source"}} ${block.text}`);
  if (block.type === "quotation")
    console.log(`${block.speaker}: ${block.text}`);
  if (block.type === "verse") console.log(block.lines.join("\n"));
  if (block.type === "list")
    console.log(
      block.items
        .map((item, n) => `${n + 1}. {${item.sigilRole}} ${item.text}`)
        .join("\n"),
    );
  if (block.type === "genealogy")
    console.log(
      block.people
        .map((person) => (person.uncertain ? `${person.name}?` : person.name))
        .join(" -> "),
    );
  if (block.type === "lacuna")
    console.log(`{lacuna} ${block.estimatedLines} lines: ${block.reason}`);
  if (block.type === "illustration")
    console.log(`{${block.family}} ${block.caption}`);
  if (block.type === "colophon")
    console.log(`{colophon} ${block.text} -- ${block.signature}`);
}

for (let i = 0; i < count; i += 1) {
  const selected =
    family && families.includes(family)
      ? family
      : families[i % families.length];
  const folio = generateFolio(`${seed}-${i}`, selected);
  if (json) {
    console.log(JSON.stringify(folio, null, 2));
  } else {
    console.log(`\n${folio.metadata.title} (${folio.metadata.seed})`);
    for (const block of folio.blocks) printBlock(block);
    if (folio.annotations.length > 0) {
      console.log("Annotations:");
      for (const note of folio.annotations)
        console.log(`{${note.sigilRole}} ${note.text}`);
    }
  }
}
