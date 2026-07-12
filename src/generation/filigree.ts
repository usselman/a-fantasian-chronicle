import type {
  ChaosProfile,
  FiligreeComplexity,
  FiligreeMotif,
  FiligreeScope,
  FiligreeSpec,
  FolioMetadata,
  ManuscriptBlock,
} from "./model";
import { createRng } from "./rng";

const motifs: readonly FiligreeMotif[] = [
  "vine", "knot", "leaf", "star", "wave", "thorn",
];

const palettes = [
  ["#3b2618", "#9d2f27", "#b58a2a"],
  ["#263f7c", "#356846", "#b58a2a"],
  ["#5f3724", "#9d2f27", "#263f7c"],
  ["#356846", "#3b2618", "#b58a2a"],
] as const;

function blockText(block: ManuscriptBlock): string | undefined {
  if (
    block.type === "paragraph" ||
    block.type === "quotation" ||
    block.type === "rubric"
  )
    return block.text;
  return undefined;
}

function complexityFor(value: number): FiligreeComplexity {
  if (value < 0.34) return "simple";
  if (value < 0.76) return "flourished";
  return "ornate";
}

function dimensions(scope: FiligreeScope): readonly [number, number] {
  if (scope === "page-frame" || scope === "page-corners") return [272, 356];
  if (scope === "word") return [96, 24];
  if (scope === "sentence") return [196, 42];
  return [224, 78];
}

function makeSpec(
  seed: string,
  index: number,
  scope: FiligreeScope,
  complexity: FiligreeComplexity,
  targetBlockId?: string,
  textMatch?: string,
): FiligreeSpec {
  const rng = createRng(`${seed}:filigree:${scope}:${index}`);
  const [logicalWidth, logicalHeight] = dimensions(scope);
  return {
    id: `filigree-${index + 1}`,
    seed: `${seed}:filigree:${scope}:${index}`,
    scope,
    complexity,
    motif: rng.pick(motifs),
    palette: [...rng.pick(palettes)],
    logicalWidth,
    logicalHeight,
    density:
      complexity === "simple" ? 0.28 : complexity === "ornate" ? 0.78 : 0.52,
    symmetry: rng.pick(["bilateral", "radial", "asymmetric"] as const),
    targetBlockId,
    textMatch,
    accessibleDescription: `${complexity} ${scope.replace("-", " ")} of ${rng.pick(motifs)} and interlaced pixels`,
  };
}

function sentenceFrom(text: string): string | undefined {
  return text
    .split(/(?<=[.!?][”’"']?)\s+/)
    .find((sentence) => sentence.length >= 18 && sentence.length <= 110);
}

function wordFrom(text: string, seed: string): string | undefined {
  const words = text.match(/\b[A-Za-z][A-Za-z’'-]{4,}\b/g) ?? [];
  const useful = words.filter(
    (word) => !/^(which|therefore|another|because|before|after|where|their|these|those)$/i.test(word),
  );
  if (!useful.length) return undefined;
  return createRng(`${seed}:filigree-word`).pick(useful);
}

export function createFiligreePlan(
  seed: string,
  metadata: FolioMetadata,
  chaos: ChaosProfile,
  blocks: readonly ManuscriptBlock[],
): FiligreeSpec[] {
  const rng = createRng(`${seed}:filigree-plan`);
  const specs: FiligreeSpec[] = [];
  const baseComplexity = complexityFor(
    (chaos.visualOrnamentDensity + chaos.symbolicDensity) / 2,
  );

  if (rng.chance(0.62)) {
    specs.push(
      makeSpec(
        seed,
        specs.length,
        rng.chance(0.58) ? "page-frame" : "page-corners",
        baseComplexity,
      ),
    );
  }

  const blockCandidates = blocks.filter(
    (block) =>
      block.type !== "illustration" &&
      block.type !== "lacuna" &&
      block.type !== "colophon",
  );
  if (blockCandidates.length && rng.chance(0.46)) {
    const target = rng.pick(blockCandidates);
    specs.push(
      makeSpec(
        seed,
        specs.length,
        rng.chance(0.56) ? "block-frame" : "block-corners",
        complexityFor(rng.next()),
        target.id,
      ),
    );
  }

  const inlineCandidates: Array<{ block: ManuscriptBlock; text: string }> = [];
  for (const block of blockCandidates) {
    if (block.type === "paragraph" && block.dropcap) continue;
    const value = blockText(block);
    if (value) inlineCandidates.push({ block, text: value });
  }
  if (inlineCandidates.length && rng.chance(0.34)) {
    const target = rng.pick(inlineCandidates);
    const sentence = sentenceFrom(target.text);
    const useSentence = Boolean(sentence) && rng.chance(0.48);
    const textMatch = useSentence
      ? sentence
      : wordFrom(target.text, `${seed}:${target.block.id}`);
    if (textMatch) {
      specs.push(
        makeSpec(
          seed,
          specs.length,
          useSentence ? "sentence" : "word",
          complexityFor(rng.next()),
          target.block.id,
          textMatch,
        ),
      );
    }
  }

  if (specs.length === 0 && chaos.visualOrnamentDensity > 0.72) {
    specs.push(
      makeSpec(seed, 0, "page-corners", "simple"),
    );
  }
  return specs.slice(0, 3).map((spec) => ({
    ...spec,
    accessibleDescription: `${spec.accessibleDescription} for ${metadata.family} manuscript`,
  }));
}
