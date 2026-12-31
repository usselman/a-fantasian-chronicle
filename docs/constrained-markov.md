# Constrained Markov language

The production generator reserves token sampling for the closing inscription. The form writers keep control of the narrative, verse, letters, and notes. About one in four folios has a colophon. It uses a short authored line, a corpus line, or a third-order Markov or hybrid candidate. Candidates that exceed 24 words fall back to the complete authored line. Court evidence and disputes unrelated to the page are excluded from this pool.

The broader corpus and token tools remain available for editorial experiments. `realizeText` prefers the requested family and role, with global material for the same role as a fallback. Production body writers live in `src/content/documents`.

Use `npm run review:markov -- --count 2` to inspect sampled pages, including the origin of closing lines. Use `npm run validate:content` to check 5,000 complete pages.

## Curating the literary archive

Prose collections live in `src/content/corpus/prose`, marginal hands live in `src/content/corpus/annotations`, and shared authoring helpers live in `src/content/corpus/helpers.ts`. Every module exports a typed readonly array. Creating a file is not registration: import it into `src/content/corpus/index.ts` and add it to `proseModules` or `annotationModules`, whose values form the public aggregates used by realization.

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
