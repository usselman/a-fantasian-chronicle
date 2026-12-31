import { expect, it } from "vitest";
import { families } from "../src/content/canon/world";
import { mysteries, rivals } from "../src/content/documents/mysteries";
import { generateFolio } from "../src/generation/generate";
import { proseWordCount } from "../src/generation/realization";

it("keeps the same witness, people, place and emblem across readings", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 256; i++) {
    const seed = "witness-" + i;
    const page = generateFolio(seed);
    const dream = generateFolio(seed, "dream");
    const hymn = generateFolio(seed, "hymn");
    const letter = generateFolio(seed, "epistle");
    const source = mysteries.find((m) => m.name === page.metadata.title)!;
    const sign = [source.sign, rivals[source.vessel].sign].find((line) =>
      dream.blocks.some((b) => b.type === "paragraph" && b.text.includes(line)),
    );
    expect(sign).toBeDefined();
    seen.add(sign!);
    for (const f of [hymn, letter]) {
      expect(f.world.primaryPlace).toEqual(page.world.primaryPlace);
      expect(f.metadata.narrator).toBe(page.metadata.narrator);
      expect(f.metadata.focus).toBe(source.vessel);
      expect(f.blocks.find((b) => b.type === "illustration")?.spec.vessel).toBe(
        source.vessel,
      );
      expect(JSON.stringify(f.blocks).toLowerCase()).toContain(sign!);
    }
  }
  expect(seen.size).toBe(mysteries.length * 2);
});

it("protects every form's core structure and substantial reading length", () => {
  for (const family of families) {
    const counts = Array.from({ length: 60 }, (_, index) => {
      const folio = generateFolio("reading-" + index, family);
      const body = folio.blocks.filter(
        (b) => b.type !== "colophon" && b.type !== "rubric",
      );
      const types = body.map((b) => b.type);
      if (family === "hymn" || family === "lament") {
        const stanzas = body.filter((b) => b.type === "verse");
        expect(stanzas.length).toBeGreaterThanOrEqual(3);
        expect(stanzas[0].refrain).toBe(stanzas.at(-1)?.refrain);
        expect(types).not.toContain("paragraph");
      }
      if (family === "law" || family === "calendar")
        expect(types).toContain("list");
      if (family === "genealogy")
        expect(types.filter((t) => t === "genealogy")).toHaveLength(2);
      if (family === "commentary" || family === "transmitted-saying")
        expect(types).toContain("quotation");
      if (family === "epistle") {
        expect(folio.blocks[0].type).toBe("rubric");
        const paragraphs = body.filter((b) => b.type === "paragraph");
        expect(
          paragraphs
            .at(-1)
            ?.text.endsWith(folio.world.narrator.givenName + "."),
        ).toBe(true);
      }
      return proseWordCount(body);
    });
    counts.sort((a, b) => a - b);
    expect(counts[0], family).toBeGreaterThan(70);
    expect(counts[30], family).toBeGreaterThan(130);
  }
});
