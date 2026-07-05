import { families } from '../src/content/canon/world';
import { generateFolio } from '../src/generation/generate';
import type { DocumentFamily } from '../src/generation/model';

const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i], process.argv[i + 1]);
const seed = args.get('--seed') ?? 'sample-1';
const count = Number(args.get('--count') ?? '1');
const family = args.get('--family') as DocumentFamily | undefined;
const json = args.get('--format') === 'json';

for (let i = 0; i < count; i += 1) {
  const selected = family && families.includes(family) ? family : families[i % families.length];
  const folio = generateFolio(`${seed}-${i}`, selected);
  if (json) {
    console.log(JSON.stringify(folio, null, 2));
  } else {
    console.log(`\n${folio.metadata.title} (${folio.metadata.seed})`);
    for (const block of folio.blocks) {
      if (block.type === 'paragraph' || block.type === 'rubric' || block.type === 'gloss') console.log(block.text);
      if (block.type === 'quotation') console.log(`${block.speaker}: ${block.text}`);
      if (block.type === 'verse') console.log(block.lines.join('\n'));
      if (block.type === 'list') console.log(block.items.map((item, n) => `${n + 1}. ${item}`).join('\n'));
      if (block.type === 'genealogy') console.log(block.people.join(' -> '));
      if (block.type === 'lacuna') console.log(`[${block.estimatedLines} lines lost: ${block.reason}]`);
      if (block.type === 'illustration') console.log(`[${block.family}: ${block.caption}]`);
    }
  }
}
