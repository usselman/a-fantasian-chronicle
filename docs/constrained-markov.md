# Constrained Markov language

The Markov layer supplements the authored document variants. Family writers still choose the narrative architecture and produce the canonical blocks; a seeded passage profile then selects a soft amount of that material, and only eligible prose beats may be realized compositionally or by a small token model. Authored text is the fallback.

Corpus entries in `src/content/corpus` carry a stable ID, family, variant, narrative role, discourse and tone labels, valid positions, semantic slots, length guidance, tags, and optional annotation kind. Existing family strings remain in place. New material can be registered incrementally with the corpus helper instead of migrating `families.ts` wholesale.

World names are represented in corpus text by indivisible tokens such as `<RULER>`, `<PLACE>`, and `<MANUSCRIPT>`. They are bound once from the current `FolioWorld`; the model never constructs proper names from syllables. Models use punctuation-aware tokens, explicit start/end states, orders 1-3 (order 2 by default), weighted entries, strict token and iteration caps, and explicit family/role fallback.

Each eligible beat chooses conservatively among authored (45%), compositional (30%), Markov (20%), and hybrid (5%) realization. Markov requests produce six isolated candidates. Explicit checks reject incomplete text, leaked slots, repetition, cycles, broken quotations, punctuation chains, excessive length, and candidates too close to the authored source. Scoring favors novelty and an appropriate sentence length; failure returns the original authored sentence.

Passage profiles are fragment, brief, standard, extended, and dense, weighted 10/24/38/20/8. Their block, prose, annotation, abrupt-ending, and illustration-placement values are soft budgets: the generator never duplicates prose merely to fill a page. Current planning is incremental: all families receive safe block selection, while chronicle, parable, hymn, lament, commentary, dream, and prophecy have family-specific role corpus material.

Annotations use kind-specific corpora and word budgets. Accepted additions, corrections, dissent, complaints, witness notes, variants, and reconstructions stay distinct. Defensive shortening first drops trailing clauses, then uses punctuation or word boundaries; a trace entry records its rare use. Colophons keep their separate block and hand behavior.

RNG forks are label-derived (`passage-profile:<family>`, `narrative-plan:<variant>`, `realization:<block>`, candidate and annotation labels, and `illustration-placement`), so adding a candidate does not consume randomness belonging to art or world creation.

Run `npm run review:markov -- --count 2` for a read-only batch showing profile, variant, sequence, word count, realization details, plain text, annotations, and warnings. `npm run validate:content` checks corpus IDs, termination-visible output, anchors, IDs, placeholders, punctuation, duplication, and diversity.

One generated chronicle witness from the review tool reads: “The mark named as dust from the ink stone is clear in one witness and scraped in another.” A generated lament beat reads: “In the season of cedar, the ruler ordered the threshold stone brought to the ford.” The names and objects vary with the current world; these examples are outputs, not fixed display copy.

Markov output remains deliberately modest. A small role corpus may often fall back, verse/list/genealogy realization remains authored, and semantic contradiction detection is heuristic rather than a general reasoner. Add several closely related entries to a role before increasing its Markov weight.

## Curating the literary archive

The corpus is the Chronicle's effective model weight. Prose collections live in `src/content/corpus/prose`, marginal hands live in `src/content/corpus/annotations`, and shared authoring helpers live in `src/content/corpus/helpers.ts`. Every module exports a typed readonly array. Creating a file is not registration: import it into `src/content/corpus/index.ts` and add it to `proseModules` or `annotationModules`, whose values form the public aggregates used by realization.

Use `entry(...)` or `entries(...)` for prose and `note(...)` or `notes(...)` for marginalia. Complete atoms require terminal punctuation and may be selected compositionally. Fragments and skeletons are marked explicitly; they contribute internal transitions during Markov training but receive no start or end states and cannot be selected as standalone output.

Run `npm run review:markov -- --count 2 --coverage` to inspect registered modules, counts by family, role, form, annotation kind, and tag, undertrained pools, structural failures, and near-duplicate editorial warnings.

Treat revision as a living manuscript tradition:

1. Generate a large representative batch.
2. Read quickly for strong lines, dull transitions, voice bleed, and malformed joins.
3. Trace successful or weak lines to their source atom IDs in the realization trace.
4. Promote unexpectedly strong generated lines into the appropriate authored collection.
5. Rewrite or remove atoms that repeatedly produce weak transitions.
6. Expand underrepresented families, roles, hands, and rhetorical forms.

Prefer atoms that carry a memorable image, reusable cadence, cultural fact, ambiguity, or family-specific habit. Avoid neutral filler: an atom that teaches no rhythm and implies no world does not belong in the archive.
