# A Fantasian Chronicle

A small static TypeScript application that opens a fictional sacred manuscript to a deterministic folio. It generates structured pages from a seeded world context, renders readable manuscript blocks, and draws original deterministic pixel-art ornaments without runtime network requests.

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

## Deployment

GitHub Actions deploys `dist` through the supported Pages artifact flow in `.github/workflows/pages.yml`. In repository settings, enable GitHub Pages with source set to **GitHub Actions**.

## Structure

- `src/content` holds human-editable canon, lexicons, and document family writers.
- `src/generation` contains seeded RNG, folio metadata, typed block models, and validation.
- `src/manuscript` renders typed blocks with DOM construction, not generated HTML strings.
- `src/art` draws deterministic pixel art and glyph captions.
- `scripts` contains validation and sampling CLI tools.
- `tests` contains generation and production-preview smoke tests.
