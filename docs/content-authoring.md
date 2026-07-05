# Content Authoring

Add new vocabulary in `src/content/canon/world.ts`. Keep names fictional and regionally coherent. Avoid direct lifts from real sacred languages or generic abstractions such as cosmic enlightenment.

Document families live in `src/content/documents/families.ts`. Each writer receives bound `FolioMetadata` and a seeded RNG, then returns a `DocumentPlan` with a variant, blocks, and annotations. Reuse the bound place, narrator, focus, region, and tradition so a folio feels coherent.

Prefer typed blocks: paragraphs, rubrics, quotations, sigil-labelled lists, verse, genealogy, lacuna, illustration, and colophon. Do not return HTML.

Use `withAnchor` and `foot(...)` for noncanonical witness notes, corrections, complaints, variants, and dissent. Use `acceptedAddition(...)` for canonical later additions that remain inline. Visible labels should be sigils, not phrases like `Later hand:` or `Judgment:`.

Examples:

```ts
withAnchor(
  paragraph("p-2", "The frontier copy reverses the order."),
  "ann-law-1-anchor",
  "variant-copy",
);
foot(
  "ann-law-1",
  "p-2",
  "variant",
  "hand-editor",
  "variant-copy",
  "Archive examiners keep both orders.",
);
```

Validate with:

```sh
npm run sample -- --family law --seed editorial --count 5
npm run validate:content
```

New content should include concrete place, person or object, institutional pressure, a family-specific movement, and a motivated disagreement. Instability should resemble manuscript phenomena: variants, corrections, erased branches, lacunae, interpolations, and witness disagreements.
