# Aesthetic System

Palette variables live in `src/styles.css`: warm vellum, bone, brown-black ink, faded rubric red, imperial purple, lapis blue, malachite green, ochre, and soot.

Typography uses Cardinal as the default printed manuscript face, with Cardinal Alternate for the cover, folio marks, and initials. Later hands use Achilles, DeiGratia, and 1413 Cursive through generated hand identities. Original body prose remains printed; annotations and autographs use handwritten fonts.

The cover is a dark worn object with the title set in `Chronicle Cover Printed` only on that surface. It has its own deterministic pixel-art canvas with corner fittings, glyph bands, wear marks, and a central seal; this cover art is independent from folio generation. Interior pages use a vellum surface with a deterministic embedded pixel-art figure framed within the text flow. The figure uses a small mirrored grid, nearest-neighbor scaling, and sigil captions while keeping the surrounding prose as selectable DOM text.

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

Inline targets exclude drop-cap paragraphs so decoration never suppresses the
established manuscript typography. Canvases are decorative and `aria-hidden`;
the underlying sentence or word remains ordinary readable text. Page, block, and
inline canvases use generous padding, restrained opacity, and pointer-free
positioning to avoid competing with notes, anchors, or controls.
