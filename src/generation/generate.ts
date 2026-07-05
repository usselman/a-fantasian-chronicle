import { writers } from '../content/documents/families';
import { createContext } from './context';
import type { DocumentFamily, GeneratedFolio, IllustrationBlock, ManuscriptBlock, ScribalAnomaly } from './model';
import { createRng } from './rng';

function glyphs(seed: string): string[] {
  const marks = ['𐑂', '∴', '⌞', '⌜', '◊', '⊙', '╳', '⟐'];
  const rng = createRng(`${seed}:glyphs`);
  return Array.from({ length: 8 }, () => rng.pick(marks) + rng.pick(['', '·', ':']));
}

export function generateFolio(seed: string, family?: DocumentFamily): GeneratedFolio {
  const rng = createRng(seed);
  const trace: string[] = [];
  const metadata = createContext(seed, rng, family);
  metadata.title = `${metadata.family.replace('-', ' ')} from ${metadata.place}`;
  const blocks = writers[metadata.family](metadata, rng.fork('blocks'));
  const art: IllustrationBlock = {
    id: 'illustration-1',
    type: 'illustration',
    family: metadata.illustrationFamily,
    caption: `${metadata.illustrationFamily} sign for ${metadata.focus}`,
    spec: {
      seed: `${seed}:art`,
      family: metadata.illustrationFamily,
      palette: ['#3b2618', '#9d2f27', '#263f7c', '#356846', '#b58a2a'],
      glyphs: glyphs(seed)
    }
  };
  blocks.splice(Math.min(2, blocks.length), 0, art);
  const countWords = (items: ManuscriptBlock[]) => items.map((block) => {
    if (block.type === 'paragraph' || block.type === 'rubric' || block.type === 'gloss') return block.text;
    if (block.type === 'quotation') return block.text;
    if (block.type === 'verse') return block.lines.join(' ');
    if (block.type === 'list') return block.items.join(' ');
    if (block.type === 'genealogy') return block.people.join(' ');
    if (block.type === 'lacuna') return block.reason;
    return block.caption;
  }).join(' ').split(/\s+/).filter(Boolean).length;
  if (countWords(blocks) < 120) {
    blocks.push({
      id: 'colophon-1',
      type: 'paragraph',
      text: `The copyist adds that this leaf was compared against ${metadata.manuscript} on vellum ${metadata.condition}. The comparison took place at ${metadata.place}, with ${metadata.audience} present and a bowl of dates set beside the ink. No agreement was reached about ${metadata.focus}, yet the witnesses preserved the dispute because the old court rule says a doubtful line may still carry a true debt.`
    });
  }
  const anomalies: ScribalAnomaly[] = [];
  if (rng.chance(0.62)) anomalies.push({ id: 'anomaly-1', tier: 'common', description: `The page is ${metadata.condition}.` });
  if (rng.chance(0.22)) anomalies.push({ id: 'anomaly-2', tier: 'occasional', description: `The scribe ${metadata.scribe} complains of ${metadata.scribalTemperament === 'hungry' ? 'thin soup' : 'cold ink'}.`, blockId: blocks[blocks.length - 1]?.id });
  if (rng.chance(0.04)) anomalies.push({ id: 'anomaly-3', tier: 'rare', description: 'A recurring glyph appears beside every mention of the gate.' });
  return { metadata, blocks, anomalies, warnings: [], trace };
}
