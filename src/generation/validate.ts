import { families } from '../content/canon/world';
import { generateFolio } from './generate';
import type { GeneratedFolio } from './model';

export interface ValidationResult {
  checked: number;
  failures: string[];
}

function words(folio: GeneratedFolio): string {
  return folio.blocks
    .map((block) => {
      if (block.type === 'paragraph' || block.type === 'rubric' || block.type === 'gloss') return block.text;
      if (block.type === 'quotation') return `${block.speaker} ${block.text}`;
      if (block.type === 'verse') return block.lines.join(' ');
      if (block.type === 'list') return block.items.join(' ');
      if (block.type === 'genealogy') return block.people.join(' ');
      if (block.type === 'lacuna') return block.reason;
      return block.caption;
    })
    .join(' ');
}

export function validateSeeds(count: number): ValidationResult {
  const failures: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const folio = generateFolio(`validation-${i}`, families[i % families.length]);
    const text = words(folio);
    if (folio.blocks.length === 0 || text.trim().length === 0) failures.push(`${i}: empty folio`);
    if (/[#{}]|undefined|null|\[object Object\]/.test(text)) failures.push(`${i}: unresolved or unsafe token`);
    const blockIds = new Set(folio.blocks.map((b) => b.id));
    if (blockIds.size !== folio.blocks.length) failures.push(`${i}: duplicate block ids`);
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    if (wordCount < 80 || wordCount > 650) failures.push(`${i}: word count ${wordCount}`);
  }
  return { checked: count, failures };
}
