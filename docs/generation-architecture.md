# Generation Architecture

Generation begins with an injected seeded RNG. `generateFolio(seed, family?)` creates `FolioMetadata` first: manuscript, family, era, date, region, place, tradition, narrator, scribe, audience, focus, condition, reliability, illustration family, and scribal temperament.

Stable named forks derive the phonology profile, world graph, hand identities, semantic sigil lexicon, chaos profile, and page-art spec. These forks use labels such as `phonology`, `world`, `hands`, `page-art`, and `blocks:<family>` so unrelated prose changes do not disturb names or visible art seeds.

The content pipeline is now:

`seed -> named RNG forks -> phonology profile -> generated entities -> folio world graph -> structured dispute -> family planner -> grammar realization -> typed manuscript blocks -> annotations -> rendering`.

The phonology source lives in `src/content/language/phonemes.ts` and preserves the supplied `letters`, `vowels`, `name1`, `name2`, and `name3` fragments from `buildingBlocks.js`. `phonology.ts` samples a manuscript-level dialect, and `words.ts` repairs generated roots, derives adjectives and collectives, and rejects bad literal substrings such as `null`.

`src/content/entities` generates people, places, institutions, manuscripts, relics, and disputes. The world graph binds those entities once per folio so a scribe, place, manuscript witness, relic, and active dispute remain stable across body text, annotations, colophon, and metadata.

The selected document planner builds a `DocumentPlan`: a structural variant, typed manuscript blocks, anchors, inline accepted additions, and annotation entries. Annotations carry textual layer, canonical status, hand identity, kind, sigil role, placement, and accessible description.

Textual layers distinguish original text, accepted later interpolation, noncanonical later notes, dissent, correction, witness notes, complaints, reconstruction, damaged readings, and colophon material. Footnote annotations must resolve to anchors. Inline annotations are only allowed for accepted interpolations.

Rendering constructs DOM nodes and text nodes. Generated prose is never inserted as unrestricted `innerHTML`. The illustration is a deterministic embedded canvas figure in the manuscript text flow. Validation generates 5,000 known seeds and rejects empty folios, unresolved tokens, duplicate IDs, orphan footnotes, invalid hands or sigils, modern visible annotation prefixes, invalid word counts, missing art layers, and repeated exact paragraphs.
