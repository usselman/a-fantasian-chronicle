# Generation Architecture

The generator now separates four concerns that used to be interleaved inside
family prose templates:

```mermaid
flowchart TD
  A[seed] --> B[named RNG forks]
  B --> C[phonology and entities]
  C --> D[folio world graph]
  D --> E[family-specific FolioScene]
  E --> F[semantic validation]
  F --> G[structural variant selection]
  G --> H[scene-grounded lexical realization]
  H --> I[typed manuscript blocks]
  I --> J[annotations, page art, rendering]
```

`generateFolio(seed, family?)` still returns the same rendered folio surface:
metadata, typed manuscript blocks, annotations, hands, sigils, page art, chaos,
anomalies, warnings, and trace. It now also carries `scene` and optional
`diagnostics` for development inspection.

## World, Scene, Plan, Realization

The world graph in `src/content/world/createWorld.ts` remains responsible for
stable generated names and entities: people, places, institutions, manuscripts,
relics, active dispute, motifs, and ritual terms.

The scene layer in `src/content/scenes` is created after the world graph and
before document planning. A `FolioScene` is a structured semantic inventory for
one page. It contains:

- a concrete premise with subject, stakes, location, tension, temporal condition,
  ideological conflict, unusual detail, and possible revelation;
- participants, institutions, locations, and objects with semantic profiles;
- beliefs, customs, events, relationships, tensions, motifs, sensory palette,
  emotional arc, causal links, claims, contradictions, revelations, and lexical
  bindings;
- rejected candidates for diagnostics.

The document family writer still selects a structural variant, but its context
now includes `scene`. Existing variant IDs and broad block shapes are preserved.
Short legacy paragraphs are grounded in the current scene, and short pages
receive additional scene-development blocks before the colophon.

Realization helpers in `src/content/grammar/realize.ts` consume scene facts for
causation, testimony, motif turns, participant references, and object references.
They also track local discourse state to reduce repeated full names.

## Semantic Tags

Scene inventory items carry pragmatic semantic metadata rather than free strings.
Tags include categories such as `human`, `institution`, `place`, `artifact`,
`resource`, `ritual`, `legal`, `military`, `funerary`, `royal`, `portable`,
`inscribable`, `breakable`, `measurable`, `taxable`, and `sacred`.

Capabilities include actions such as `testify`, `rule`, `decree`, `inherit`,
`carry`, `worship`, `tax`, `measure`, `repair`, `break`, `inscribe`, `seal`,
`ration`, `besiege`, `process`, `bury`, `sing`, `teach`, `accuse`, `conceal`,
`transfer`, and `interpret`.

Use helpers from `src/content/scenes/constraints.ts`:

```ts
pickObject(rng, scene, { compatibleWith: "carry", anyTags: ["ritual"] });
pickParticipant(rng, scene, { canPerform: "testify" });
pickLocation(rng, scene, { supports: ["process"] });
```

These helpers enforce compatibility before prose is realized.

## Family Scenes

Every document family has an explicit scene entrypoint under
`src/content/scenes/families/`. The family modules define premise kind,
narrative mode, conceptual concerns, and variant hints, then delegate shared
inventory construction to `families/common.ts`.

Examples:

- chronicle: royal life or heroic battle, with legitimacy, succession, conquest,
  reform, campaign cost, terrain, and public memory;
- hymn: ritual praise, petition, sacred contradiction, and refrain;
- parable: tested rule, reversal, recognition, and unresolved obligation;
- law: inherited custom against imposed measure, repair, property, and precedent;
- lament: abandoned objects, public ruin, grief, and self-accusation;
- genealogy: descent, adoption, namesake confusion, and succession;
- bestiary: creature report, omen, medicine, and regional custom.

## Chronicle Restrictions

Chronicle scenes are validated in `src/content/scenes/validation.ts`.
Every chronicle must be either:

- `royal-life`: centered on a monarch, reign stage, public act, succession,
  reform, failure, burial, or legacy; or
- `heroic-battle`: centered on a named royal or heroic military figure, campaign,
  siege, battle, strategic reversal, cost, and later interpretation.

Validation rejects chronicle scenes without `chronicleMode`, without a royal
principal subject, or without consequential royal or military events.

## Motifs

Motifs are generated in `src/content/scenes/motifs.ts` as linked transformations:

`seed motif -> physical form -> social meaning -> metaphor -> scribal echo`

The scene uses the same motif family across body text, illustration captions,
annotations, and colophons where appropriate. This keeps strangeness grounded in
scene semantics instead of disconnected imagery.

## RNG Boundaries

Generation remains deterministic. Important forks include:

- `world`, with internal forks such as `phonology`, `place:*`, `person:*`,
  `institution:*`, `manuscript:*`, and `relic:*`;
- `scene:<family>`, with internal forks for `participants`, `locations`,
  `objects`, `events`, `relationships`, `premise`, `belief`, `motifs`, and
  `sensory`;
- `plan:<family>` for structural variant selection and block realization;
- page-art and sigil forks remain independent of prose planning.

Create new forks with stable labels. Do not use `Math.random()`.

## Adding Content

To add a lexical item, prefer semantic inventory or domain data with tags and
capabilities. If an item is a physical object, make sure it has the capabilities
needed by scene events that may select it.

To add a scene concept, extend the relevant family module or shared scene
inventory. Connect it to a premise, event, belief, claim, custom, relationship,
or motif rather than inserting it directly into a sentence.

To add a structural variant, keep the existing `Variant` shape in
`src/content/documents/families.ts`, but draw content from `ctx.scene`,
`pickObject`, `pickParticipant`, realization helpers, and lexical bindings.
Avoid embedding replaceable story nouns directly in prose.

To add a document family, add it to `DocumentFamily`, `families`, a scene family
module, `createScene.ts`, and the `writers` map. Add family validation rules if
the family has strict semantic requirements.

## Annotations

Annotations should draw from scene contradictions, hidden events, alternate
witnesses, or revelations. The scene keeps annotation-only material available
before body text is built, so footnotes do not invent unrelated late facts.

## Diagnostics

`GeneratedFolio.diagnostics` includes premise, participants, events, causal
chain, motifs, contradictions, selected variant, consumed fact IDs, annotation
evidence, and rejected candidates.

Use:

```sh
npm run sample -- --seed debug --count 1 --family chronicle --show-scene x
```

The normal reader UI does not render the diagnostic object.

## Validation

Scene validation checks required roles, ID integrity, event compatibility,
causal links, central tension, annotation evidence, and chronicle scope.

Corpus validation checks block and annotation integrity, unresolved tokens,
article errors, exposed internal scene IDs, primary-text length, anomaly length,
commentary shorter than primary text, repeated paragraphs, and diversity.

Run:

```sh
npm run test
npm run validate:content
npm run build
```

`validate:content` reports diversity, family primary-length percentiles,
commentary length percentiles, repeated paragraph count, and unresolved token
count.
