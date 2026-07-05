export interface Rng {
  readonly seed: string;
  next(): number;
  int(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  chance(probability: number): boolean;
  fork(label: string): Rng;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createRng(seed: string): Rng {
  let state = hashSeed(seed) || 0x9e3779b9;
  const api: Rng = {
    seed,
    next() {
      state += 0x6d2b79f5;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) {
      return Math.floor(api.next() * (max - min + 1)) + min;
    },
    pick(items) {
      if (items.length === 0) throw new Error("Cannot pick from an empty list");
      return items[api.int(0, items.length - 1)];
    },
    chance(probability) {
      return api.next() < probability;
    },
    fork(label) {
      return createRng(
        `${seed}:${label}:${Math.floor(api.next() * 1_000_000_000)}`,
      );
    },
  };
  return api;
}

export function newSeed(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(2));
  return `${bytes[0].toString(36)}-${bytes[1].toString(36)}`;
}
