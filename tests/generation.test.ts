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
import {
  articleFor,
  pluralize,
  sentence,
  stripTerminal,
  weightedPick,
} from "../src/content/grammar/text";
import { generateFolio } from "../src/generation/generate";
import { createRng } from "../src/generation/rng";
import { validateSeeds } from "../src/generation/validate";
import { proseCorpus } from "../src/content/corpus";
import { generateMarkov, tokenize, trainMarkov } from "../src/generation/markov";
import {
  bindSemanticTokens,
  passageProfiles,
  realizeText,
  rejectCandidate,
  shortenAtBoundary,
} from "../src/generation/realization";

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

  it("trains and realizes token Markov models deterministically", () => {
    const sources = proseCorpus.filter((entry) => entry.role === "opening");
    const a = trainMarkov(sources, 2);
    const b = trainMarkov(sources, 2);
    expect([...a.transitions]).toEqual([...b.transitions]);
    expect(generateMarkov(a, createRng("markov-fixed"), { minTokens: 5, maxTokens: 50 }))
      .toEqual(generateMarkov(b, createRng("markov-fixed"), { minTokens: 5, maxTokens: 50 }));
    expect(trainMarkov(sources, 1).order).toBe(1);
    expect(trainMarkov(sources, 3).order).toBe(3);
  });

  it("binds semantic placeholders only to the current folio world", () => {
    const folio = generateFolio("semantic-binding", "chronicle");
    const bound = bindSemanticTokens("<RULER> kept <MANUSCRIPT> at <PLACE>.", folio.world, createRng("binding"));
    expect(bound).toContain(folio.world.ruler.displayName);
    expect(bound).toContain(folio.world.manuscripts[0].displayName);
    expect(bound).toContain(folio.world.primaryPlace.displayName);
    expect(bound).not.toMatch(/<[A-Z_]+>/);
  });

  it("rejects malformed candidates and always has an authored fallback", () => {
    expect(rejectCandidate("the gate the gate")).toContain("incomplete");
    expect(rejectCandidate("The the gate.")).toContain("adjacent repetition");
    const folio = generateFolio("fallback-world", "law");
    const result = realizeText("The authored line remains.", "law", "colophon", folio.world, createRng("force-empty-role"));
    expect(result.text).toBe("The authored line remains.");
    expect(result.fallback || result.mode === "authored").toBe(true);
  });

  it("keeps defensive shortening word-aware and nonempty", () => {
    const result = shortenAtBoundary("Three lines were lost beneath the stain; the winter court scraped the remainder.", 7);
    expect(result.shortened).toBe(true);
    expect(tokenize(result.text).length).toBeGreaterThan(0);
    expect(result.text).toMatch(/[.!?]$/);
  });

  it("reaches every page profile with broad structural and length variation", () => {
    const folios = Array.from({ length: 500 }, (_, index) => generateFolio(`profile-sample-${index}`, families[index % families.length]));
    const selected = new Set(folios.map((folio) => folio.trace.find((line) => line.startsWith("passage profile"))?.split(" -> ")[1]));
    expect(selected).toEqual(new Set(passageProfiles.map((profile) => profile.name)));
    const counts = folios.map((folio) => folio.blocks.length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeGreaterThanOrEqual(4);
    expect(folios.some((folio) => folio.trace.includes("passage profile -> fragment") && folio.blocks.length <= 4)).toBe(true);
  });

  it("uses Markov conservatively and keeps notes shorter than prose", () => {
    const folios = Array.from({ length: 400 }, (_, index) => generateFolio(`strategy-sample-${index}`, families[index % families.length]));
    const realizations = folios.flatMap((folio) => folio.trace.filter((line) => line.startsWith("realization ")));
    const markov = realizations.filter((line) => /-> (markov|hybrid)/.test(line)).length;
    expect(markov).toBeGreaterThan(0);
    expect(markov).toBeLessThan(realizations.length);
    const noteLengths = folios.flatMap((folio) => folio.annotations.map((note) => note.text.split(/\s+/).length));
    const paragraphLengths = folios.flatMap((folio) => folio.blocks.filter((block) => block.type === "paragraph").map((block) => block.text.split(/\s+/).length));
    expect(noteLengths.reduce((a, b) => a + b, 0) / noteLengths.length)
      .toBeLessThan(paragraphLengths.reduce((a, b) => a + b, 0) / paragraphLengths.length);
  });
});
