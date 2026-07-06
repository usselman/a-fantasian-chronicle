# Aesthetic System

Palette variables live in `src/styles.css`: warm vellum, bone, brown-black ink, faded rubric red, imperial purple, lapis blue, malachite green, ochre, and soot.

Typography uses Cardinal as the default printed manuscript face, with Cardinal Alternate for the cover, folio marks, and initials. Later hands use Achilles, DeiGratia, and 1413 Cursive through generated hand identities. Original body prose remains printed; annotations and autographs use handwritten fonts.

The cover is a dark worn object with the title set in `Chronicle Cover Printed` only on that surface. It has its own deterministic pixel-art canvas with corner fittings, glyph bands, wear marks, and a central seal; this cover art is independent from folio generation. Interior pages use a vellum surface with a deterministic embedded pixel-art figure framed within the text flow. The figure uses a small mirrored grid, nearest-neighbor scaling, and sigil captions while keeping the surrounding prose as selectable DOM text.

Semantic labels use procedural inline SVG sigils. Decorative border marks and stains are hidden from assistive technology; semantic sigils carry accessible labels. Footnotes occupy a lower commentary region with handwritten typography and bidirectional sigil links.

Avoid glass effects, dashboards, stock fantasy borders, copied manuscript scans, external font CDNs, and unreadable novelty body fonts. Respect reduced motion and keep controls subordinate to the folio.
