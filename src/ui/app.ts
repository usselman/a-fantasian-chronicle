import { families } from '../content/canon/world';
import { generateFolio } from '../generation/generate';
import type { DocumentFamily, GeneratedFolio } from '../generation/model';
import { newSeed } from '../generation/rng';
import { renderFolio } from '../manuscript/render';

interface State {
  current?: GeneratedFolio;
  recent: GeneratedFolio[];
}

function getSeedFromUrl(): string | undefined {
  return new URL(window.location.href).searchParams.get('seed') ?? undefined;
}

function setSeedUrl(seed: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set('seed', seed);
  window.history.replaceState(null, '', url);
}

export function mountApp(root: HTMLElement): void {
  const state: State = { recent: [] };
  const shell = document.createElement('main');
  shell.className = 'app-shell';
  const controls = document.createElement('nav');
  controls.className = 'controls';
  controls.setAttribute('aria-label', 'Manuscript controls');
  const open = document.createElement('button');
  open.textContent = 'Open the book to a random page';
  const next = document.createElement('button');
  next.textContent = 'Next random page';
  const copy = document.createElement('button');
  copy.textContent = 'Copy permalink';
  const family = document.createElement('select');
  family.setAttribute('aria-label', 'Document family');
  const any = document.createElement('option');
  any.value = '';
  any.textContent = 'Any family';
  family.append(any);
  for (const item of families) {
    const option = document.createElement('option');
    option.value = item;
    option.textContent = item.replace('-', ' ');
    family.append(option);
  }
  const recent = document.createElement('select');
  recent.setAttribute('aria-label', 'Recent folios');
  const stage = document.createElement('section');
  stage.className = 'stage';
  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('aria-live', 'polite');
  controls.append(open, next, copy, family, recent);
  shell.append(controls, stage, status);
  root.replaceChildren(shell);

  const show = (seed: string, forced?: DocumentFamily) => {
    try {
      const folio = generateFolio(seed, forced);
      state.current = folio;
      state.recent = [folio, ...state.recent.filter((r) => r.metadata.seed !== seed)].slice(0, 8);
      setSeedUrl(seed);
      stage.replaceChildren(renderFolio(folio));
      recent.replaceChildren(...state.recent.map((r) => {
        const option = document.createElement('option');
        option.value = r.metadata.seed;
        option.textContent = `${r.metadata.folioNumber} ${r.metadata.family}`;
        return option;
      }));
      status.textContent = `Opened folio ${folio.metadata.folioNumber}, ${folio.metadata.family}.`;
    } catch (error) {
      const failure = document.createElement('article');
      failure.className = 'folio failure';
      const h = document.createElement('h1');
      h.textContent = 'The folio cannot be read';
      const p = document.createElement('p');
      p.textContent = error instanceof Error ? error.message : 'Unknown generation error';
      failure.append(h, p);
      stage.replaceChildren(failure);
      console.error(error);
    }
  };

  const selectedFamily = () => (family.value ? (family.value as DocumentFamily) : undefined);
  open.addEventListener('click', () => show(newSeed(), selectedFamily()));
  next.addEventListener('click', () => show(newSeed(), selectedFamily()));
  copy.addEventListener('click', async () => {
    await navigator.clipboard?.writeText(window.location.href);
    status.textContent = 'Permalink copied.';
  });
  recent.addEventListener('change', () => show(recent.value));
  show(getSeedFromUrl() ?? 'first-vellum-0001', selectedFamily());
}
