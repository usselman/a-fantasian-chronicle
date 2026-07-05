import { describe, expect, it } from 'vitest';
import { generateFolio } from '../src/generation/generate';
import { validateSeeds } from '../src/generation/validate';

describe('generation', () => {
  it('is deterministic for text and art specs', () => {
    const a = generateFolio('golden-cistern-7', 'chronicle');
    const b = generateFolio('golden-cistern-7', 'chronicle');
    expect(a).toEqual(b);
  });

  it('creates distinct document structures', () => {
    expect(generateFolio('law-seed', 'law').blocks.some((b) => b.type === 'list')).toBe(true);
    expect(generateFolio('hymn-seed', 'hymn').blocks.some((b) => b.type === 'verse')).toBe(true);
    expect(generateFolio('genealogy-seed', 'genealogy').blocks.some((b) => b.type === 'genealogy')).toBe(true);
  });

  it('validates representative seeds', () => {
    const result = validateSeeds(120);
    expect(result.failures).toEqual([]);
  });
});
