# Content Authoring

Add new vocabulary in `src/content/canon/world.ts`. Keep names fictional and regionally coherent. Avoid direct lifts from real sacred languages or generic abstractions such as cosmic enlightenment.

Document families live in `src/content/documents/families.ts`. Each writer receives bound `FolioMetadata` and a seeded RNG. Reuse the bound place, narrator, focus, region, and tradition so a folio feels coherent.

Prefer typed blocks: paragraphs, rubrics, quotations, lists, verse, genealogy, gloss, lacuna, and illustration. Do not return HTML. Validate with:

```sh
npm run sample -- --family law --seed editorial --count 5
npm run validate:content
```

New content should include concrete place, person or object, institutional pressure, and a formal signature for its family.
