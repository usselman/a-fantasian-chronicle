# A Fantasian Chronicle

Open the cover to draw a page of a fictional sacred manuscript. Choose a form from **Any family** to see another account of the same mystery. **Next random page** draws a different seed and keeps the selected form. Choose the first option to return to mixed browsing.

Try `?seed=reading-3&family=dream`, then read the same event as an epistle or a hymn. Permalinks preserve the seed and any selected form. Generation is local and deterministic within a release. Earlier links open new readings after a generator revision.

## Development

Prerequisites: Node 20 and npm 10.

```sh
npm ci
npm run dev
```

Useful commands:

```sh
npm run typecheck
npm run lint
npm run test
npm run validate:content
npm run sample -- --family chronicle --seed review --count 3
npm run build
npm run test:e2e
npm run check
```

The production site is built by Vite with `base: /a-fantasian-chronicle/`.

## Manuscript system

- The [writer’s guide](docs/content-authoring.md) explains the shared mysteries, rival accounts and form-specific writers.
- The [generation notes](docs/generation-architecture.md) describe how the writers use a seed and how the revision was evaluated.
- EB Garamond and Fondamento ship locally via Fontsource. Their licenses are in `public/assets/fonts/licenses`. Cardinal sets titles and controls. Cardinal Alternate sets initials and folio numbers.
- The binding uses SVG paths. The mirrored page glyphs use a seeded pixel grid. All prose remains selectable. Sigils link comments to passages in both directions.

## Deployment

A push to `main` starts both Pages and Build HTML. Pages uses the project base path. The itch build uses relative paths, reads the target from `product.env` and uploads via Butler when configured. Use `npm run build:itch` for a local HTML bundle.

## Structure

- `src/content` holds human-editable canon and document family planners.
- `src/content/language`, `src/content/entities`, `src/content/world`, and `src/content/grammar` build the generated lexicon, names, world graph, disputes, and prose realization.
- `src/generation` contains seeded RNG, folio metadata, hands, sigils, chaos profile, art specs, and validation/diversity checks.
- `src/manuscript` renders typed blocks, sigils, footnotes, colophons, and page shells with DOM construction.
- `src/art` draws deterministic embedded pixel-art manuscript figures.
- `scripts` contains validation and sampling CLI tools.
- `tests` contains generation and production-preview smoke tests.
