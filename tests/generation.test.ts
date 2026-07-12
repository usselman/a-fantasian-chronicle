import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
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
import {
  annotationCorpus,
  annotationModules,
  auditCorpus,
  isDirectOutputEntry,
  proseCorpus,
  proseModules,
  supportedSemanticTokens,
} from "../src/content/corpus";
import { entry } from "../src/content/corpus/helpers";
import { fragmentCorpus } from "../src/content/corpus/prose/fragments";
import { mythCorpus } from "../src/content/corpus/prose/myth";
import { generateMarkov, tokenize, trainMarkov } from "../src/generation/markov";
import {
  bindSemanticTokens,
  familyNarrativePlans,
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
    expect(sentence("read ‘widow,’ not ‘judge.’")).toBe("Read ‘widow,’ not ‘judge.’");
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

  it("keeps colophons short, varied, corpus-informed, and near twenty-five percent", () => {
    const folios = Array.from({ length: 1200 }, (_, index) =>
      generateFolio(`colophon-sample-${index}`, families[index % families.length]),
    );
    const colophons = folios.flatMap((folio) =>
      folio.blocks.filter((block) => block.type === "colophon"),
    );
    const rate = colophons.length / folios.length;
    expect(rate).toBeGreaterThan(0.2);
    expect(rate).toBeLessThan(0.3);
    expect(colophons.every((block) => block.text.split(/\s+/).length <= 24)).toBe(true);
    expect(new Set(colophons.map((block) => block.text)).size).toBeGreaterThan(40);
    expect(
      folios.some((folio) =>
        folio.trace.some(
          (line) =>
            line.startsWith("realization colophon-1 ->") &&
            /sources=colophon-/.test(line),
        ),
      ),
    ).toBe(true);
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

  it("generates deterministic filigree across every scope and complexity", () => {
    const folios = Array.from({ length: 900 }, (_, index) =>
      generateFolio(`filigree-sample-${index}`, families[index % families.length]),
    );
    const scopes = new Set(folios.flatMap((folio) => folio.filigree.map((spec) => spec.scope)));
    const complexities = new Set(
      folios.flatMap((folio) => folio.filigree.map((spec) => spec.complexity)),
    );
    expect(scopes).toEqual(
      new Set([
        "page-frame",
        "page-corners",
        "block-frame",
        "block-corners",
        "sentence",
        "word",
      ]),
    );
    expect(complexities).toEqual(new Set(["simple", "flourished", "ornate"]));
    for (const folio of folios) {
      expect(folio.filigree.length).toBeLessThanOrEqual(3);
      const blockIds = new Set(folio.blocks.map((block) => block.id));
      for (const spec of folio.filigree) {
        if (spec.targetBlockId) expect(blockIds.has(spec.targetBlockId)).toBe(true);
        if (spec.textMatch && spec.targetBlockId) {
          const target = folio.blocks.find((block) => block.id === spec.targetBlockId);
          const visible =
            target?.type === "paragraph" ||
            target?.type === "quotation" ||
            target?.type === "rubric"
              ? target.text
              : "";
          expect(visible).toContain(spec.textMatch);
        }
      }
    }
  });

  it("imports every registered corpus module into its aggregate", () => {
    expect(proseCorpus).toEqual(Object.values(proseModules).flat());
    expect(annotationCorpus).toEqual(Object.values(annotationModules).flat());
    expect(proseCorpus.length).toBeGreaterThanOrEqual(350);
    expect(annotationCorpus.length).toBeGreaterThanOrEqual(150);
    const corpusRoot = fileURLToPath(new URL("../src/content/corpus/", import.meta.url));
    const proseFiles = readdirSync(`${corpusRoot}/prose`).map((name) => name.replace(/\.ts$/, "")).sort();
    const annotationFiles = readdirSync(`${corpusRoot}/annotations`).map((name) => name.replace(/\.ts$/, "")).sort();
    expect(Object.keys(proseModules).sort()).toEqual(proseFiles);
    expect(Object.keys(annotationModules).sort()).toEqual(annotationFiles);
  });

  it("keeps corpus IDs globally unique and structural validation clean", () => {
    const all = [...proseCorpus, ...annotationCorpus];
    expect(new Set(all.map((value) => value.id))).toHaveLength(all.length);
    expect(auditCorpus(all).errors).toEqual([]);
  });

  it("rejects unsupported placeholders and exact source duplicates", () => {
    const invalid = {
      ...entry("invalid-placeholder", "global", "opening", "<UNSUPPORTED> entered the gate.", ["test"]),
      requiredSlots: ["<UNSUPPORTED>"],
    } as unknown as (typeof proseCorpus)[number];
    const duplicate = { ...proseCorpus[0], id: "duplicate-source" };
    const errors = auditCorpus([invalid, proseCorpus[0], duplicate]).errors;
    expect(errors.some((value) => value.includes("unsupported placeholder"))).toBe(true);
    expect(errors.some((value) => value.includes("duplicate corpus text"))).toBe(true);
  });

  it("binds every supported semantic placeholder", () => {
    const folio = generateFolio("all-semantic-bindings", "myth");
    const text = bindSemanticTokens(supportedSemanticTokens.join(" "), folio.world, createRng("all-bindings"));
    expect(text).not.toMatch(/<[A-Z_]+>/);
  });

  it("keeps fragments out of direct output while using them in training", () => {
    expect(fragmentCorpus.every((value) => !isDirectOutputEntry(value))).toBe(true);
    const complete = entry("training-complete", "global", "action", "The scribes argued beneath the broken seal.", ["test"]);
    const fragment = entry("training-fragment", "global", "action", "beneath the broken seal", ["test"], 1, "fragment");
    const model = trainMarkov([complete, fragment], 2);
    expect(model.sources).toContain(fragment);
    expect(model.transitions.has("beneath\u0001the")).toBe(true);
    const folio = generateFolio("fragment-direct-world", "chronicle");
    for (let index = 0; index < 80; index += 1) {
      const result = realizeText("The authored line remains.", "chronicle", "action", folio.world, createRng(`fragment-direct-${index}`));
      if (result.mode === "compositional")
        expect(result.sourceIds.every((id) => !id.startsWith("fragment-") && !id.startsWith("skeleton-"))).toBe(true);
    }
  });

  it("provides multiple myth atoms for every planned myth role", () => {
    const planned = familyNarrativePlans.myth;
    expect(planned).toBeDefined();
    for (const role of new Set([...(planned?.required ?? []), ...(planned?.optional ?? []), ...(planned?.endings ?? [])])) {
      if (role === "colophon") continue;
      expect(mythCorpus.filter((value) => value.role === role).length).toBeGreaterThanOrEqual(5);
    }
  });

  it("keeps annotation modules isolated by kind and within budgets", () => {
    for (const values of Object.values(annotationModules)) {
      expect(new Set(values.map((value) => value.annotationKind)).size).toBe(1);
      expect(auditCorpus(values).errors).toEqual([]);
    }
  });

  it("reports near duplicates as editorial warnings without hard failure", () => {
    const left = entry("near-left", "global", "judgment", "The gate remembers every hand that carried the broken seal.", ["test"]);
    const right = entry("near-right", "global", "judgment", "The gate remembers every hand that carried a broken seal.", ["test"]);
    const audit = auditCorpus([left, right]);
    expect(audit.errors).toEqual([]);
    expect(audit.warnings.some((value) => value.includes("near duplicate"))).toBe(true);
  });
});
