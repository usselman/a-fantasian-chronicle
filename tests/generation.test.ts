import { describe, expect, it } from "vitest";
import { families } from "../src/content/canon/world";
import { generateFolio } from "../src/generation/generate";
import { validateSeeds } from "../src/generation/validate";

describe("generation", () => {
  it("is deterministic for prose, hands, sigils, art, borders, and annotations", () => {
    const a = generateFolio("golden-cistern-7", "chronicle");
    const b = generateFolio("golden-cistern-7", "chronicle");
    expect(a).toEqual(b);
  });

  it("different seeds vary meaningfully", () => {
    const a = generateFolio("variation-a", "dream");
    const b = generateFolio("variation-b", "dream");
    expect(a.metadata.seed).not.toEqual(b.metadata.seed);
    expect(a.blocks).not.toEqual(b.blocks);
    expect(a.pageArt.seed).not.toEqual(b.pageArt.seed);
  });

  it("places noncanonical notes in the footnote collection", () => {
    const folio = generateFolio("notes-seed", "law");
    expect(
      folio.annotations.some(
        (note) =>
          note.placement === "footnote" &&
          note.canonicalStatus === "noncanonical",
      ),
    ).toBe(true);
  });

  it("marks canonical later additions inline with a sigil", () => {
    const folio = generateFolio("myth-inline", "myth");
    expect(
      folio.annotations.some(
        (note) =>
          note.placement === "inline" &&
          note.sigilRole === "canonical-interpolation",
      ),
    ).toBe(true);
    expect(
      folio.blocks.some(
        (block) =>
          block.type === "paragraph" && (block.additions?.length ?? 0) > 0,
      ),
    ).toBe(true);
  });

  it("keeps every footnote marker resolvable", () => {
    const folio = generateFolio("footnote-links", "commentary");
    const anchorIds = new Set(
      folio.blocks.flatMap((block) =>
        "anchors" in block
          ? (block.anchors ?? []).map((anchor) => anchor.id)
          : [],
      ),
    );
    for (const note of folio.annotations.filter(
      (entry) => entry.placement === "footnote",
    )) {
      expect(anchorIds.has(note.anchorId ?? "")).toBe(true);
    }
  });

  it("assigns stable fonts to hands", () => {
    const folio = generateFolio("font-seed", "epistle");
    const later = folio.hands.find((hand) => hand.id === "hand-later");
    expect(later?.fontFamily).toMatch(/Chronicle Hand/);
    expect(
      new Set(folio.hands.map((hand) => hand.fontFamily)).size,
    ).toBeGreaterThan(2);
    expect(
      folio.hands.find((hand) => hand.id === "hand-original")?.fontFamily,
    ).toBe("Chronicle Printed");
  });

  it("uses stable art sub-seeds", () => {
    const folio = generateFolio("art-stability", "bestiary");
    expect(folio.pageArt.backgroundSeed).toBe("art-stability:art:background");
    expect(folio.pageArt.borderSeed).toBe("art-stability:art:border");
  });

  it("each family has variants and validates representative seeds", () => {
    for (const family of families) {
      const variants = new Set(
        Array.from(
          { length: 8 },
          (_, i) => generateFolio(`variant-${family}-${i}`, family).trace[0],
        ),
      );
      expect(variants.size).toBeGreaterThan(1);
    }
    expect(validateSeeds(150).failures).toEqual([]);
  });
});
