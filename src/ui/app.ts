import { families } from "../content/canon/world";
import { generateFolio } from "../generation/generate";
import type { DocumentFamily, GeneratedFolio } from "../generation/model";
import { newSeed } from "../generation/rng";
import { renderCoverArt } from "../art/coverArt";
import { createSigilLexicon } from "../generation/sigils";
import { renderSigil } from "../manuscript/sigilRenderer";
import { renderFolio } from "../manuscript/render";

interface State {
  current?: GeneratedFolio;
  recent: GeneratedFolio[];
}

function setSeedUrl(seed?: string, family?: DocumentFamily): void {
  const url = new URL(window.location.href);
  url.hash = "";
  if (seed) url.searchParams.set("seed", seed);
  else url.searchParams.delete("seed");
  if (family) url.searchParams.set("family", family);
  else url.searchParams.delete("family");
  window.history.replaceState(null, "", url);
}

export function mountApp(root: HTMLElement): void {
  const state: State = { recent: [] };
  const shell = document.createElement("main");
  shell.className = "app-shell";
  const controls = document.createElement("nav");
  controls.className = "controls";
  controls.setAttribute("aria-label", "Manuscript controls");
  const open = document.createElement("button");
  open.textContent = "Open the book to a random page";
  const close = document.createElement("button");
  close.textContent = "Cover";
  close.className = "return-to-cover";
  const next = document.createElement("button");
  next.textContent = "Next random page";
  const copy = document.createElement("button");
  copy.textContent = "Copy permalink";
  const family = document.createElement("select");
  family.setAttribute("aria-label", "Document family");
  const any = document.createElement("option");
  any.value = "";
  any.textContent = "Any family";
  family.append(any);
  for (const item of families) {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item.replace("-", " ");
    family.append(option);
  }
  const recent = document.createElement("select");
  recent.setAttribute("aria-label", "Recent folios");
  const stage = document.createElement("section");
  stage.className = "stage";
  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("aria-live", "polite");
  const fontProbe = document.createElement("div");
  fontProbe.className = "font-probe";
  fontProbe.setAttribute("aria-hidden", "true");
  for (const font of [
    "Chronicle Printed",
    "Chronicle Printed Alternate",
    "Chronicle Cover Printed",
    "Chronicle Hand Achilles",
    "Chronicle Hand Deigratt",
    "Chronicle Hand Fondamento",
  ]) {
    const span = document.createElement("span");
    span.style.fontFamily = `"${font}"`;
    span.textContent = "A Fantasian Chronicle 0123456789 .,;:?!";
    fontProbe.append(span);
  }

  shell.append(controls, stage, status, fontProbe);
  root.replaceChildren(shell);

  const renderCover = () => {
    shell.classList.add("is-cover");
    controls.replaceChildren(open);
    const cover = document.createElement("section");
    cover.className = "book-cover";
    cover.setAttribute("aria-label", "Closed book cover");
    const title = document.createElement("h1");
    const face = document.createElement("button");
    face.type = "button";
    face.addEventListener("click", () => open.click());
    const marks = document.createElement("span");
    marks.className = "cover-marks";
    marks.setAttribute("aria-hidden", "true");
    const glyphs = createSigilLexicon("binding");
    for (const role of [
      "source",
      "place",
      "feast",
      "date",
      "autograph",
    ] as const)
      marks.append(renderSigil(glyphs[role]));
    face.append(
      "A Fantasian",
      document.createElement("br"),
      "Chronicle",
      renderCoverArt(),
      marks,
    );
    title.append(face);
    cover.append(title);
    stage.replaceChildren(cover);
  };

  const renderFullControls = () => {
    shell.classList.remove("is-cover");
    controls.replaceChildren(open, next, copy, family, recent);
  };

  const show = (requestedSeed?: string, forced?: DocumentFamily) => {
    try {
      renderFullControls();
      let folio = generateFolio(requestedSeed ?? newSeed(), forced);
      // Choose the URL seed here. Reading any given URL stays history-independent.
      if (!requestedSeed) {
        const repeats = (page: GeneratedFolio) =>
          state.recent.some(
            (previous, index) =>
              (page.metadata.title !== undefined &&
                previous.metadata.title === page.metadata.title) ||
              (index < 4 &&
                (previous.metadata.focus === page.metadata.focus ||
                  (previous.metadata.family === page.metadata.family &&
                    previous.variant === page.variant))),
          );
        for (let tries = 0; tries < 8 && repeats(folio); tries++) {
          folio = generateFolio(newSeed(), forced);
        }
      }
      const { seed } = folio.metadata;
      state.current = folio;
      state.recent = [
        folio,
        ...state.recent.filter(
          (r) =>
            r.metadata.seed !== seed ||
            r.metadata.family !== folio.metadata.family,
        ),
      ].slice(0, 8);
      family.value = forced ?? "";
      setSeedUrl(seed, forced);
      stage.replaceChildren(renderFolio(folio), close);
      recent.replaceChildren(
        ...state.recent.map((r, index) => {
          const option = document.createElement("option");
          option.value = String(index);
          option.textContent = `${r.metadata.folioNumber} ${r.metadata.family}`;
          return option;
        }),
      );
      status.textContent = `Opened folio ${folio.metadata.folioNumber}, ${folio.metadata.family}.`;
      stage
        .querySelector<HTMLElement>(".folio-content")
        ?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } catch (error) {
      const failure = document.createElement("article");
      failure.className = "folio failure";
      const h = document.createElement("h1");
      h.textContent = "The folio cannot be read";
      const p = document.createElement("p");
      p.textContent =
        error instanceof Error ? error.message : "Unknown generation error";
      failure.append(h, p);
      stage.replaceChildren(failure);
      console.error(error);
    }
  };

  const selectedFamily = () =>
    family.value ? (family.value as DocumentFamily) : undefined;
  close.addEventListener("click", () => {
    setSeedUrl();
    family.value = "";
    renderCover();
    open.focus();
  });
  family.addEventListener("change", () => {
    if (state.current) show(state.current.metadata.seed, selectedFamily());
  });
  open.addEventListener("click", () => show(undefined, selectedFamily()));
  next.addEventListener("click", () => show(undefined, selectedFamily()));
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      status.textContent = "Permalink copied.";
      copy.textContent = "Copied";
      window.setTimeout(() => {
        copy.textContent = "Copy permalink";
      }, 1800);
    } catch {
      window.prompt("Copy this folio link", window.location.href);
    }
  });
  recent.addEventListener("change", () => {
    const { seed, family } = state.recent[Number(recent.value)].metadata;
    show(seed, family);
  });
  const params = new URL(window.location.href).searchParams;
  const seed = params.get("seed");
  if (seed) {
    show(
      seed,
      families.find((item) => item === params.get("family")),
    );
  } else {
    renderCover();
  }
}
