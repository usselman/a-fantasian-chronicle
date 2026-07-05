import { renderPixelArt } from '../art/pixelArt';
import type { GeneratedFolio, ManuscriptBlock } from '../generation/model';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
};

function appendText(parent: HTMLElement, text: string): void {
  parent.append(document.createTextNode(text));
}

function renderBlock(block: ManuscriptBlock): HTMLElement {
  if (block.type === 'paragraph') {
    const p = el('p', block.dropcap ? 'manuscript-p dropcap' : 'manuscript-p');
    appendText(p, block.text);
    return p;
  }
  if (block.type === 'rubric') {
    const p = el('p', 'rubric');
    appendText(p, block.text);
    return p;
  }
  if (block.type === 'quotation') {
    const q = el('blockquote', 'quotation');
    const cite = el('cite');
    appendText(cite, block.speaker);
    const p = el('p');
    appendText(p, block.text);
    q.append(cite, p);
    return q;
  }
  if (block.type === 'verse') {
    const div = el('div', 'verse');
    for (const line of block.lines) {
      const lineEl = el('p');
      appendText(lineEl, line);
      div.append(lineEl);
    }
    if (block.refrain) {
      const refrain = el('p', 'refrain');
      appendText(refrain, block.refrain);
      div.append(refrain);
    }
    return div;
  }
  if (block.type === 'list') {
    const list = el(block.ordered ? 'ol' : 'ul', 'clause-list');
    for (const item of block.items) {
      const li = el('li');
      appendText(li, item);
      list.append(li);
    }
    return list;
  }
  if (block.type === 'genealogy') {
    const div = el('div', 'genealogy');
    appendText(div, block.people.join(' -> '));
    if (block.note) {
      const note = el('p', 'gloss');
      appendText(note, block.note);
      div.append(note);
    }
    return div;
  }
  if (block.type === 'gloss') {
    const aside = el('aside', `gloss ${block.hand}`);
    appendText(aside, block.text);
    return aside;
  }
  if (block.type === 'lacuna') {
    const div = el('div', 'lacuna');
    appendText(div, `[${block.estimatedLines} lines lost: ${block.reason}]`);
    return div;
  }
  const figure = el('figure', `folio-art art-${block.family}`);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', block.caption);
  renderPixelArt(canvas, block.spec);
  const caption = el('figcaption');
  appendText(caption, `${block.caption} ${block.spec.glyphs.join(' ')}`);
  figure.append(canvas, caption);
  return figure;
}

export function renderFolio(folio: GeneratedFolio): HTMLElement {
  const article = el('article', `folio family-${folio.metadata.family}`);
  article.dataset.seed = folio.metadata.seed;
  const header = el('header', 'folio-header');
  const title = el('h1');
  appendText(title, 'A Fantasian Chronicle');
  const meta = el('p', 'folio-meta');
  appendText(meta, `${folio.metadata.manuscript} · fol. ${folio.metadata.folioNumber} · ${folio.metadata.date}`);
  header.append(title, meta);
  const body = el('section', 'folio-body');
  body.setAttribute('aria-label', folio.metadata.title);
  for (const block of folio.blocks) body.append(renderBlock(block));
  const footer = el('footer', 'folio-footer');
  appendText(footer, `${folio.metadata.reliability}; copied by ${folio.metadata.scribe}.`);
  article.append(header, body, footer);
  return article;
}
