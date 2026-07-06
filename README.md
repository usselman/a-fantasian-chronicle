# A Fantasian Chronicle

A small static TypeScript application that opens a fictional sacred manuscript to a deterministic folio. It generates structured pages from a seeded world context, renders readable manuscript blocks, draws deterministic manuscript art, and keeps provenance, hands, sigils, annotations, and page damage in the generated model.

Without a `?seed=` parameter, the app opens on a closed cover. Press **Open the book to a random page** to generate a folio and update the URL. Loading a direct `?seed=...` permalink bypasses the cover and recreates the same text, hands, sigils, annotations, and page art.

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

## Manuscript System

- The closed cover title uses `Chronicle Cover Printed`; printed manuscript text uses the standard manuscript face.
- Cardinal Alternate is used for cover lettering, folio marks, and initials.
- Later hands use Achilles, DeiGratia, and 1413 Cursive through deterministic hand identities.
- Footnotes are lower-page manuscript annotations linked by procedural SVG sigils.
- Accepted later additions remain inline and carry a provenance sigil.
- The cover has its own deterministic pixel-art canvas and glyph ornament. Folio illustrations remain embedded framed pixel-art figures inside the manuscript text flow, leaving prose selectable DOM text.
- Font files are served from `public/assets/fonts` under the GitHub Pages base path. No license files are present in the repo, so they are documented as user-supplied assets with licensing not asserted here.

## Deployment

GitHub Actions deploys `dist` through the supported Pages artifact flow in `.github/workflows/pages.yml`. In repository settings, enable GitHub Pages with source set to **GitHub Actions**.

## Structure

- `src/content` holds human-editable canon and document family planners.
- `src/content/language`, `src/content/entities`, `src/content/world`, and `src/content/grammar` build the generated lexicon, names, world graph, disputes, and prose realization.
- `src/generation` contains seeded RNG, folio metadata, hands, sigils, chaos profile, art specs, and validation/diversity checks.
- `src/manuscript` renders typed blocks, sigils, footnotes, colophons, and page shells with DOM construction.
- `src/art` draws deterministic embedded pixel-art manuscript figures.
- `scripts` contains validation and sampling CLI tools.
- `tests` contains generation and production-preview smoke tests.
