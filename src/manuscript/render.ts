import { renderPixelArt } from "../art/pixelArt";
import { renderFiligree } from "../art/filigree";
import type {
  AnnotationEntry,
  GeneratedFolio,
  HandIdentity,
  FiligreeSpec,
  ManuscriptBlock,
  SigilRole,
} from "../generation/model";
import { renderSigil } from "./sigilRenderer";

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
};

function text(parent: HTMLElement, value: string): void {
  parent.append(document.createTextNode(value));
}

function filigreeCanvas(spec: FiligreeSpec, className: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.className = `filigree-canvas ${className}`;
  canvas.dataset.filigreeId = spec.id;
  canvas.dataset.scope = spec.scope;
  canvas.setAttribute("aria-hidden", "true");
  canvas.title = spec.accessibleDescription;
  renderFiligree(canvas, spec);
  return canvas;
}

function inlineFiligree(
  folio: GeneratedFolio,
  blockId: string,
): FiligreeSpec | undefined {
  return folio.filigree.find(
    (spec) =>
      spec.targetBlockId === blockId &&
      (spec.scope === "sentence" || spec.scope === "word") &&
      spec.textMatch,
  );
}

function decoratedText(
  parent: HTMLElement,
  value: string,
  folio: GeneratedFolio,
  blockId: string,
): void {
  const spec = inlineFiligree(folio, blockId);
  if (!spec?.textMatch) {
    text(parent, value);
    return;
  }
  const index = value.indexOf(spec.textMatch);
  if (index < 0) {
    text(parent, value);
    return;
  }
  text(parent, value.slice(0, index));
  const span = el(
    "span",
    `filigree-inline filigree-${spec.scope} complexity-${spec.complexity}`,
  );
  text(span, spec.textMatch);
  span.append(filigreeCanvas(spec, "filigree-inline-canvas"));
  parent.append(span);
  text(parent, value.slice(index + spec.textMatch.length));
}

function decorateBlock(
  element: HTMLElement,
  blockId: string,
  folio: GeneratedFolio,
): HTMLElement {
  const spec = folio.filigree.find(
    (candidate) =>
      candidate.targetBlockId === blockId &&
      (candidate.scope === "block-frame" || candidate.scope === "block-corners"),
  );
  if (!spec) return element;
  element.classList.add(
    "filigree-block-target",
    `filigree-${spec.scope}`,
    `complexity-${spec.complexity}`,
  );
  element.append(filigreeCanvas(spec, "filigree-block-canvas"));
  return element;
}

function handStyle(hand: HandIdentity): string {
  return `--hand-font: "${hand.fontFamily}"; --hand-ink: ${hand.inkColor}; --hand-tilt: ${hand.rotationDeg}deg;`;
}

function sigil(
  folio: GeneratedFolio,
  role: SigilRole,
  className?: string,
): SVGSVGElement {
  return renderSigil(folio.sigils[role], className);
}

function marker(
  folio: GeneratedFolio,
  annotation: AnnotationEntry,
): HTMLAnchorElement {
  const a = el("a", "note-marker") as HTMLAnchorElement;
  a.id = `marker-${annotation.id}`;
  a.href = `#note-${annotation.id}`;
  a.setAttribute("aria-label", annotation.accessibleDescription);
  a.append(sigil(folio, annotation.sigilRole));
  return a;
}

function annotationsForBlock(
  folio: GeneratedFolio,
  blockId: string,
): AnnotationEntry[] {
  return folio.annotations.filter(
    (entry) =>
      entry.targetBlockId === blockId && entry.placement === "footnote",
  );
}

function renderParagraph(
  block: Extract<ManuscriptBlock, { type: "paragraph" }>,
  folio: GeneratedFolio,
): HTMLElement {
  const p = el("p", block.dropcap ? "manuscript-p dropcap" : "manuscript-p");
  decoratedText(p, block.text, folio, block.id);
  for (const addition of block.additions ?? []) {
    const span = el("span", "inline-addition");
    span.append(sigil(folio, addition.sigilRole, "sigil inline-sigil"));
    text(span, ` ${addition.text}`);
    p.append(" ", span);
  }
  for (const annotation of annotationsForBlock(folio, block.id))
    p.append(" ", marker(folio, annotation));
  return p;
}

function renderVerse(
  block: Extract<ManuscriptBlock, { type: "verse" }>,
  folio: GeneratedFolio,
): HTMLElement {
  const div = el("div", "verse");
  block.lines.forEach((line, index) => {
    const lineEl = el("p");
    text(lineEl, line);
    if (index === block.lines.length - 1) {
      for (const annotation of annotationsForBlock(folio, block.id))
        lineEl.append(" ", marker(folio, annotation));
    }
    div.append(lineEl);
  });
  if (block.refrain) {
    const refrain = el("p", "refrain");
    text(refrain, block.refrain);
    div.append(refrain);
  }
  return div;
}

function renderBlock(
  block: ManuscriptBlock,
  folio: GeneratedFolio,
): HTMLElement {
  switch (block.type) {
    case "paragraph":
      return renderParagraph(block, folio);
    case "rubric": {
      const p = el("p", "rubric");
      if (block.sigilRole) p.append(sigil(folio, block.sigilRole), " ");
      decoratedText(p, block.text, folio, block.id);
      return p;
    }
    case "quotation": {
      const q = el("blockquote", "quotation");
      const cite = el("cite");
      text(cite, block.speaker);
      const p = el("p");
      decoratedText(p, block.text, folio, block.id);
      q.append(cite, p);
      return q;
    }
    case "verse":
      return renderVerse(block, folio);
    case "list": {
      const list = el(block.ordered ? "ol" : "ul", "clause-list");
      for (const item of block.items) {
        const li = el("li");
        li.append(sigil(folio, item.sigilRole), " ");
        text(li, item.text);
        list.append(li);
      }
      return list;
    }
    case "genealogy": {
      const div = el("div", "genealogy");
      block.people.forEach((person, index) => {
        if (index > 0) div.append(" ");
        const span = el(
          "span",
          person.uncertain ? "uncertain-name" : undefined,
        );
        text(
          span,
          person.title ? `${person.name} (${person.title})` : person.name,
        );
        div.append(span);
        if (index < block.people.length - 1) div.append(" / ");
      });
      for (const annotation of annotationsForBlock(folio, block.id))
        div.append(" ", marker(folio, annotation));
      return div;
    }
    case "lacuna": {
      const div = el("div", "lacuna");
      div.setAttribute(
        "aria-label",
        `${block.estimatedLines} lines lost: ${block.reason}`,
      );
      div.append(sigil(folio, "lacuna"));
      const rule = el("span", "abraded-line");
      div.append(rule);
      return div;
    }
    case "illustration": {
      const figure = el("figure", `folio-art art-${block.family}`);
      const canvas = document.createElement("canvas");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", block.caption);
      renderPixelArt(canvas, block.spec);
      const caption = el("figcaption");
      block.spec.glyphs.forEach((glyph) =>
        caption.append(renderSigil(glyph, "sigil caption-sigil")),
      );
      figure.append(canvas, caption);
      return figure;
    }
    case "colophon": {
      const hand = folio.hands.find(
        (candidate) => candidate.id === block.handId,
      );
      const footer = el("footer", "colophon");
      if (hand) footer.setAttribute("style", handStyle(hand));
      footer.append(sigil(folio, "colophon"), " ");
      text(footer, block.text);
      const signature = el("span", "autograph");
      signature.append(" ");
      signature.append(sigil(folio, "autograph", "sigil inline-sigil"));
      text(signature, ` ${block.signature}`);
      footer.append(signature);
      return footer;
    }
    default: {
      const neverBlock: never = block;
      throw new Error(`Unhandled block type: ${JSON.stringify(neverBlock)}`);
    }
  }
}

function renderHeader(folio: GeneratedFolio): HTMLElement {
  const header = el("header", "folio-header");
  header.setAttribute(
    "aria-label",
    `${folio.metadata.manuscript}, folio ${folio.metadata.folioNumber}, ${folio.metadata.date}`,
  );
  const line = el("div", "folio-mark-line");
  line.append(
    sigil(folio, "source"),
    sigil(folio, "date"),
    sigil(folio, "place"),
  );
  const folioMark = el("span", "folio-mark");
  text(folioMark, folio.metadata.folioNumber);
  const rubric = el("p", "running-rubric");
  text(
    rubric,
    `${folio.metadata.family.replace("-", " ")} · ${folio.world.primaryPlace.root}`,
  );
  line.append(folioMark);
  header.append(line);
  const title = folio.metadata.title;
  if (title) {
    const heading = el("h1", "folio-title");
    if (title.length > 26 || title.endsWith("?"))
      heading.classList.add("verse-title");
    text(heading, title);
    header.append(heading);
  }
  header.append(rubric);
  return header;
}

function renderFootnotes(folio: GeneratedFolio): HTMLElement {
  const notes = el("aside", "footnote-region");
  notes.setAttribute("aria-label", "Manuscript lower annotations");
  const rule = el("div", "footnote-rule");
  rule.setAttribute("aria-hidden", "true");
  notes.append(rule);
  for (const entry of folio.annotations.filter(
    (note) => note.placement === "footnote",
  )) {
    const hand = folio.hands.find((candidate) => candidate.id === entry.handId);
    const note = el("p", "footnote-entry");
    note.id = `note-${entry.id}`;
    if (hand) note.setAttribute("style", handStyle(hand));
    const back = el("a", "note-return") as HTMLAnchorElement;
    back.href = `#marker-${entry.id}`;
    back.setAttribute("aria-label", `Return to ${entry.accessibleDescription}`);
    back.append(sigil(folio, entry.sigilRole));
    note.append(back, " ");
    text(note, entry.text);
    notes.append(note);
  }
  return notes;
}

export function renderFolio(folio: GeneratedFolio): HTMLElement {
  const sheet = el(
    "div",
    `folio family-${folio.metadata.family} density-${folio.pageArt.density}`,
  );
  sheet.dataset.seed = folio.metadata.seed;
  const content = el("article", "folio-content");
  content.tabIndex = 0;
  content.setAttribute(
    "aria-label",
    folio.metadata.title ??
      `${folio.metadata.family.replace("-", " ")}, folio ${folio.metadata.folioNumber}`,
  );
  const body = el("section", "folio-body");
  for (const block of folio.blocks)
    body.append(decorateBlock(renderBlock(block, folio), block.id, folio));
  content.append(renderHeader(folio), body, renderFootnotes(folio));
  for (const spec of folio.filigree.filter(
    (candidate) =>
      candidate.scope === "page-frame" || candidate.scope === "page-corners",
  )) {
    sheet.append(
      filigreeCanvas(
        spec,
        `filigree-page-canvas filigree-${spec.scope} complexity-${spec.complexity}`,
      ),
    );
  }
  sheet.append(content);
  return sheet;
}
