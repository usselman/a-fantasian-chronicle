# Aesthetic System

Palette variables live in `src/styles.css`: warm vellum, bone, brown-black ink, faded rubric red, imperial purple, lapis blue, malachite green, ochre, and soot.

Cardinal sets the title on the binding, page headings and pale header controls. EB Garamond sets prose and italic refrains. Cardinal Alternate marks folio numbers and initials. Later hands have their own fonts, ink colors and angles.

The binding has two birds and a sprig cut from simple SVG paths on an oxblood field. Five smaller marks come from the same sigil vocabulary as the interior. The title is live text. Either the cover or the button above it opens the book.

Interior pages use flat unruled vellum. Prose runs in two columns when space permits. Hymns and laments keep their stanzas in one column with hanging indents. A folio’s seed determines a mirrored 18 by 18 pixel glyph that stays the same across readings.

Semantic labels use procedural inline SVG sigils. Decorative border marks and stains are hidden from assistive technology; semantic sigils carry accessible labels. Footnotes occupy a lower commentary region with handwritten typography and bidirectional sigil links.

Avoid glass effects, dashboards, stock fantasy borders, copied manuscript scans, external font CDNs, and unreadable novelty body fonts. Respect reduced motion and keep controls subordinate to the folio.
# Procedural filigree

Filigree is generated as a separate deterministic presentation layer. The prose,
world, annotations, and page-art seeds do not depend on it. A folio may receive
up to three independently forked ornaments targeting the page frame, page
corners, a manuscript block, a short sentence, or a single word.

`src/generation/filigree.ts` selects scope, target, complexity, motif, symmetry,
and palette. `src/art/filigree.ts` renders the result to transparent low-resolution
canvases with pixel smoothing disabled. All corner geometry is orthogonal: nested
L-brackets, square knots, and sparse ruled accents. Simple, flourished, and ornate
specs vary density without changing the text or its accessibility order.

Inline targets exclude drop-cap paragraphs. A small pixel ornament marks a phrase or sits beside a paragraph in the gutter. These decorative canvases are hidden from assistive technology and leave the text selectable.
