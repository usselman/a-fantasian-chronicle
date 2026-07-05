# Generation Architecture

Generation begins with an injected seeded RNG. `generateFolio(seed, family?)` creates `FolioMetadata` first: manuscript, family, era, date, region, place, tradition, narrator, scribe, audience, focus, condition, reliability, illustration family, and scribal temperament.

Stable named forks derive hand identities, the semantic sigil lexicon, chaos profile, and page-art spec. These forks use labels such as `hands`, `page-art`, `art:background`, and `art:border` so unrelated prose changes do not disturb visible art seeds.

The selected document planner builds a `DocumentPlan`: a structural variant, typed manuscript blocks, anchors, inline accepted additions, and annotation entries. Annotations carry textual layer, canonical status, hand identity, kind, sigil role, placement, and accessible description.

Textual layers distinguish original text, accepted later interpolation, noncanonical later notes, dissent, correction, witness notes, complaints, reconstruction, damaged readings, and colophon material. Footnote annotations must resolve to anchors. Inline annotations are only allowed for accepted interpolations.

Rendering constructs DOM nodes and text nodes. Generated prose is never inserted as unrestricted `innerHTML`. The illustration is a deterministic embedded canvas figure in the manuscript text flow. Validation generates 5,000 known seeds and rejects empty folios, unresolved tokens, duplicate IDs, orphan footnotes, invalid hands or sigils, modern visible annotation prefixes, invalid word counts, missing art layers, and repeated exact paragraphs.
