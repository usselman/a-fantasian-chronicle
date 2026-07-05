# Generation Architecture

Generation begins with an injected seeded RNG. `generateFolio(seed, family?)` creates `FolioMetadata` first: manuscript, family, era, date, region, place, tradition, narrator, scribe, audience, focus, condition, reliability, illustration family, and scribal temperament.

The selected document writer builds typed manuscript blocks from that context. The anomaly and illustration pass then adds bounded scribal life and deterministic pixel-art specs. The same seed recreates identical metadata, prose, art spec, glyphs, and anomalies.

Rendering happens in `src/manuscript/render.ts` by constructing DOM nodes and assigning text nodes. Generated prose is never inserted as unrestricted `innerHTML`.

Validation generates many known seeds and rejects empty folios, unresolved tokens, duplicate block IDs, unsafe strings, and invalid word counts.
