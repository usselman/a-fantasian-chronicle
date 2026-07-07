import { describe, expect, it } from "vitest";
import { families } from "../src/content/canon/world";
import {
  createPhonology,
  makeRoot,
  passesPhonotactics,
  repairWord,
} from "../src/content/language";
import { createPerson, createPlace } from "../src/content/entities/factories";
import { createDiscourse, personRef } from "../src/content/grammar/realize";
import { pickObject, pickParticipant } from "../src/content/scenes/constraints";
import { createFolioScene } from "../src/content/scenes/createScene";
import { validateScene } from "../src/content/scenes/validation";
import {
  articleFor,
  pluralize,
  sentence,
  stripTerminal,
  weightedPick,
} from "../src/content/grammar/text";
import { generateFolio } from "../src/generation/generate";
import { createContext } from "../src/generation/context";
import { createRng } from "../src/generation/rng";
import { validateSeeds } from "../src/generation/validate";
import type { ManuscriptBlock } from "../src/generation/model";

function isCommentaryParagraph(
  block: ManuscriptBlock,
): block is Extract<ManuscriptBlock, { type: "paragraph" }> {
  return block.type === "paragraph" && block.layer === "commentary";
}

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
    const folio = Array.from({ length: 24 }, (_, index) =>
      generateFolio(`notes-seed-${index}`, "law"),
    ).find((candidate) =>
      candidate.annotations.some(
        (note) =>
          note.placement === "footnote" &&
          note.canonicalStatus === "noncanonical",
      ),
    );
    expect(folio).toBeDefined();
    expect(
      folio?.annotations.some(
        (note) =>
          note.placement === "footnote" &&
          note.canonicalStatus === "noncanonical",
      ),
    ).toBe(true);
  });

  it("marks canonical later additions inline with a sigil", () => {
    const folio = Array.from({ length: 24 }, (_, index) =>
      generateFolio(`myth-inline-${index}`, "myth"),
    ).find((candidate) =>
      candidate.annotations.some(
        (note) =>
          note.placement === "inline" &&
          note.sigilRole === "canonical-interpolation",
      ),
    );
    expect(folio).toBeDefined();
    expect(
      folio?.annotations.some(
        (note) =>
          note.placement === "inline" &&
          note.sigilRole === "canonical-interpolation",
      ),
    ).toBe(true);
    expect(
      folio?.blocks.some(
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
    const result = validateSeeds(150);
    expect(result.failures).toEqual([]);
    expect(result.metrics.uniquePersonalNames).toBeGreaterThan(120);
  });

  it("normalizes phonemes and repairs generated words", () => {
    const rng = createRng("language-test");
    const profile = createPhonology("language-test", rng);
    const root = makeRoot(rng.fork("root"), profile, "place");
    expect(passesPhonotactics(root, profile)).toBe(true);
    expect(repairWord("Koooossss----", profile).length).toBeLessThanOrEqual(18);
  });

  it("composes entities with stable references and no duplicate local names", () => {
    const rng = createRng("entity-test");
    const profile = createPhonology("entity-test", rng.fork("phonology"));
    const place = createPlace(rng.fork("place"), profile, "place-test");
    const person = createPerson(
      rng.fork("person"),
      profile,
      "person-test",
      "scribe",
      place,
    );
    expect(place.displayName).toContain(place.root);
    expect(person.displayName).toContain(person.givenName);
    const discourse = createDiscourse();
    expect(personRef(person, discourse, rng)).toBe(person.displayName);
    expect(personRef(person, discourse, rng).length).toBeGreaterThan(0);
  });

  it("keeps world entities stable inside one folio", () => {
    const folio = generateFolio("world-stability", "chronicle");
    expect(folio.metadata.place).toBe(folio.world.primaryPlace.displayName);
    expect(folio.metadata.manuscript).toBe(
      folio.world.manuscripts[0].displayName,
    );
    expect(folio.metadata.narrator).toBe(folio.world.narrator.displayName);
    expect(folio.world.activeDispute.claimA).not.toEqual(
      folio.world.activeDispute.claimB,
    );
  });

  it("creates inspectable scenes with valid semantic references", () => {
    const folio = generateFolio("scene-integrity", "law");
    const result = validateScene(folio.scene);
    expect(result.failures).toEqual([]);
    expect(folio.scene.premise.summary.length).toBeGreaterThan(40);
    expect(folio.scene.events.length).toBeGreaterThanOrEqual(2);
    expect(folio.scene.causalChain.length).toBeGreaterThanOrEqual(1);
    expect(folio.diagnostics?.scenePremise).toBe(folio.scene.premise.summary);
  });

  it("keeps chronicles scoped to royal life or heroic battle", () => {
    for (let i = 0; i < 120; i += 1) {
      const folio = generateFolio(`chronicle-scope-${i}`, "chronicle");
      expect(["royal-life", "heroic-battle"]).toContain(
        folio.scene.premise.chronicleMode,
      );
      expect(folio.scene.participants[0].profile.tags).toContain("royal");
      expect(
        folio.scene.events.some((event) =>
          ["accession", "decree", "campaign", "siege", "battle", "burial"].includes(
            event.type,
          ),
        ),
      ).toBe(true);
    }
  });

  it("selects semantically compatible participants and objects", () => {
    const folio = generateFolio("compatibility-selection", "hymn");
    const participant = pickParticipant(createRng("compatibility-p"), folio.scene, {
      canPerform: "testify",
    });
    const object = pickObject(createRng("compatibility-o"), folio.scene, {
      compatibleWith: "carry",
      anyTags: ["ritual", "legal"],
    });
    expect(participant.profile.capabilities).toContain("testify");
    expect(object.profile.capabilities).toContain("carry");
    expect(object.profile.tags.some((tag) => tag === "ritual" || tag === "legal"))
      .toBe(true);
  });

  it("keeps scene facts stable when realization forks differ", () => {
    const seed = "scene-fork-stability";
    const rngA = createRng(seed);
    const rngB = createRng(seed);
    const { world: worldA } = createContext(seed, rngA, "parable");
    const { world: worldB } = createContext(seed, rngB, "parable");
    const a = createFolioScene(seed, "parable", rngA, worldA);
    rngA.fork("realization-only").next();
    const b = createFolioScene(seed, "parable", rngB, worldB);
    expect(a.scene.premise).toEqual(b.scene.premise);
    expect(a.scene.events).toEqual(b.scene.events);
  });

  it("varies page length from a single canon sentence to fuller commented pages", () => {
    const folios = Array.from({ length: 180 }, (_, i) =>
      generateFolio(`length-tier-${i}`, families[i % families.length]),
    );
    const tiers = new Set(
      folios.map((folio) => folio.trace.find((entry) => entry.startsWith("page length -> "))),
    );
    expect(tiers.has("page length -> single")).toBe(true);
    expect(tiers.has("page length -> full")).toBe(true);

    const single = folios.find((folio) =>
      folio.trace.includes("page length -> single"),
    );
    expect(single).toBeDefined();
    const textBlocks = single!.blocks.filter(
      (block) => block.type !== "illustration",
    );
    expect(textBlocks).toHaveLength(1);
    expect(textBlocks[0].type).toBe("paragraph");
    expect(single!.annotations).toHaveLength(0);
    expect(single!.anomalies).toHaveLength(0);

    const commented = folios.find((folio) =>
      folio.blocks.some(isCommentaryParagraph),
    );
    expect(commented).toBeDefined();
    const commentary = commented!.blocks.filter(isCommentaryParagraph);
    expect(commentary.length).toBeGreaterThan(0);
    for (const block of commentary) expect(block.text).toMatch(/\bcomments:/);
  });

  it("keeps scribal commentary shorter than primary text and hides scene ids", () => {
    const folio = generateFolio("commentary-length", "commentary");
    const primary = folio.blocks
      .filter((block) => block.type !== "colophon" && block.type !== "illustration")
      .map((block) => {
        if (block.type === "paragraph") return block.text;
        if (block.type === "quotation") return block.text;
        if (block.type === "verse") return block.lines.join(" ");
        if (block.type === "list") return block.items.map((item) => item.text).join(" ");
        return "";
      })
      .join(" ");
    const primaryWords = primary.split(/\s+/).filter(Boolean).length;
    for (const anomaly of folio.anomalies) {
      const words = anomaly.description.split(/\s+/).filter(Boolean).length;
      expect(words).toBeLessThanOrEqual(65);
      expect(words).toBeLessThan(primaryWords);
    }
    expect(primary).not.toMatch(/\b(scene|participant|event|object)-[a-z0-9-]+\b/i);
  });

  it("keeps unrelated art forks stable for a given seed", () => {
    const a = generateFolio("fork-stability", "hymn");
    const b = generateFolio("fork-stability", "law");
    expect(a.pageArt.backgroundSeed).toBe(b.pageArt.backgroundSeed);
    expect(a.world.primaryPlace.displayName).toBe(
      b.world.primaryPlace.displayName,
    );
  });

  it("normalizes articles, plurals, punctuation, and weighted choices", () => {
    expect(articleFor("apprentice")).toBe("an apprentice");
    expect(articleFor("witness")).toBe("a witness");
    expect(pluralize("tally")).toBe("tallies");
    expect(pluralize("fig knife")).toBe("fig knives");
    expect(sentence("  gate answered,,  ")).toBe("Gate answered.");
    expect(stripTerminal("Already done...")).toBe("Already done");
    const rng = createRng("weighted-choice");
    expect(
      weightedPick(rng, [
        { weight: 0, value: "never" },
        { weight: 1, value: "always" },
      ]),
    ).toBe("always");
  });

  it("parable variants produce distinct narrative architectures", () => {
    const folios = Array.from({ length: 40 }, (_, i) =>
      generateFolio(`parable-structure-${i}`, "parable"),
    );
    const variants = new Set(
      folios.map((folio) => folio.trace[0]?.replace("family variant -> ", "")),
    );
    const blockSequences = new Set(
      folios.map((folio) => folio.blocks.map((block) => block.type).join(">")),
    );
    expect(variants.size).toBeGreaterThanOrEqual(6);
    expect(blockSequences.size).toBeGreaterThanOrEqual(4);
    expect(
      folios.some((folio) =>
        folio.blocks.some((block) => block.type === "quotation"),
      ),
    ).toBe(true);
    expect(
      folios.some((folio) =>
        folio.blocks.some((block) => block.type === "lacuna"),
      ),
    ).toBe(true);
    expect(
      folios.some((folio) =>
        folio.blocks
          .filter((block) => block.type === "paragraph")
          .some((block) =>
            /therefore|only when|by then|no answer/i.test(block.text),
          ),
      ),
    ).toBe(true);
  });
});
