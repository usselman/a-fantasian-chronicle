import { expect, test } from "@playwright/test";

test("cover opens into an interior folio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/a-fantasian-chronicle/");
  await expect(page.locator(".book-cover")).toBeVisible();
  await expect(page.locator(".cover-art")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "A Fantasian Chronicle" }),
  ).toBeVisible();
  const coverFont = await page
    .getByRole("heading", { name: "A Fantasian Chronicle" })
    .evaluate((node) => getComputedStyle(node).fontFamily);
  expect(coverFont).toContain("Chronicle Cover Printed");
  await expect(page.locator(".folio")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Open the book to a random page" })
    .click();
  await expect(page.locator(".book-cover")).toHaveCount(0);
  await expect(page.locator(".folio")).toBeVisible();
  expect(new URL(page.url()).searchParams.get("seed")).toBeTruthy();
  await expect(
    page.getByRole("heading", { name: "A Fantasian Chronicle" }),
  ).toHaveCount(0);
  expect(
    (await page.locator(".folio-body").innerText()).trim().length,
  ).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test("direct seed bypasses cover and reproduces the same page", async ({
  page,
}) => {
  await page.goto("/a-fantasian-chronicle/?seed=permalink-42");
  await expect(page.locator(".book-cover")).toHaveCount(0);
  await expect(page.locator(".folio")).toBeVisible();
  const first = await page.locator(".folio").innerText();
  const canvasBox = await page.locator(".folio-art canvas").boundingBox();
  expect(canvasBox?.width).toBeGreaterThan(100);
  await page.reload();
  await expect(page.locator(".folio")).toBeVisible();
  expect(await page.locator(".folio").innerText()).toEqual(first);
});

test("footnote sigils are linked and handwritten", async ({ page }) => {
  await page.goto("/a-fantasian-chronicle/?seed=footnote-direct-3");
  const marker = page.locator(".note-marker").first();
  await expect(marker).toBeVisible();
  await marker.focus();
  await marker.press("Enter");
  await expect(page.locator(".footnote-entry").first()).toBeInViewport();
  const font = await page
    .locator(".footnote-entry")
    .first()
    .evaluate((node) => getComputedStyle(node).fontFamily);
  expect(font).toContain("Chronicle Hand");
  await page.locator(".note-return").first().press("Enter");
  await expect(marker).toBeFocused();
  await expect(marker).toBeInViewport();
  const visible = await page.locator(".folio").innerText();
  expect(visible).not.toMatch(
    /Later hand:|Judgment:|Green hand:|Dubious:|Habitat:|Use:|Sign:|Reliability:|copied by/,
  );
});

test("embedded art, fonts, and assets load under the Pages base path", async ({
  page,
}) => {
  const failed: string[] = [];
  page.on("response", (response) => {
    if (response.status() === 404) failed.push(response.url());
  });
  await page.goto("/a-fantasian-chronicle/?seed=font-art-e2e");
  await expect(page.locator(".folio-art")).toBeVisible();
  await expect(page.locator(".folio-art canvas")).toBeVisible();
  const bodyFont = await page
    .locator("body")
    .evaluate((node) => getComputedStyle(node).fontFamily);
  expect(bodyFont).toContain("Chronicle Printed");
  const fontStatus = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      printed: document.fonts.check('16px "Chronicle Printed"'),
      alternate: document.fonts.check('16px "Chronicle Printed Alternate"'),
      cover: document.fonts.check('16px "Chronicle Cover Printed"'),
      achilles: document.fonts.check('16px "Chronicle Hand Achilles"'),
      deigratt: document.fonts.check('16px "Chronicle Hand Deigratt"'),
      fondamento: document.fonts.check('16px "Chronicle Hand Fondamento"'),
    };
  });
  expect(fontStatus).toEqual({
    printed: true,
    alternate: true,
    cover: true,
    achilles: true,
    deigratt: true,
    fondamento: true,
  });
  expect(failed).toEqual([]);
});

test("procedural filigree decorates page, block, and inline text safely", async ({
  page,
}) => {
  await page.goto("/a-fantasian-chronicle/?seed=filigree-direct-4");
  await expect(page.locator(".filigree-page-canvas")).toBeVisible();
  await expect(page.locator(".filigree-block-canvas")).toBeVisible();
  await expect(page.locator(".filigree-inline-canvas")).toBeVisible();
  const canvases = page.locator(".filigree-canvas");
  await expect(canvases).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await expect(canvases.nth(index)).toHaveAttribute("aria-hidden", "true");
    expect(
      await canvases
        .nth(index)
        .evaluate((node) => getComputedStyle(node).imageRendering),
    ).toBe("pixelated");
  }
  const decoratedText = (
    await page.locator(".filigree-inline").innerText()
  ).trim();
  expect(decoratedText.length).toBeGreaterThan(4);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".folio")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("reading one mystery in another form survives links and recent history", async ({
  page,
}) => {
  await page.goto("/a-fantasian-chronicle/?seed=reading-3&family=epistle");
  const letter = await page.locator(".folio-body").innerText();
  await expect(page.locator(".folio-title")).toHaveCount(0);
  await expect(page.getByRole("article")).toHaveAccessibleName(/epistle, folio /);
  const emblem = await page
    .locator(".folio-art canvas")
    .getAttribute("aria-label");
  const form = page.getByRole("combobox", { name: "Document family" });
  await form.selectOption("hymn");
  const title = await page.locator(".folio-title").innerText();
  expect(title.length).toBeGreaterThan(0);
  await expect(page.locator(".folio-art canvas")).toHaveAttribute(
    "aria-label",
    emblem!,
  );
  await expect(page.locator(".verse").first()).toBeVisible();
  const hymn = await page.locator(".folio-body").innerText();
  expect(new URL(page.url()).searchParams.get("family")).toBe("hymn");
  await page.getByRole("combobox", { name: "Recent folios" }).selectOption("1");
  expect(await page.locator(".folio-body").innerText()).toBe(letter);
  await expect(page.locator(".folio-title")).toHaveCount(0);
  await form.selectOption("hymn");
  await page.reload();
  await expect(page.locator(".folio-title")).toHaveText(title);
  expect(await page.locator(".folio-body").innerText()).toBe(hymn);
  await expect(form).toHaveValue("hymn");
  await page.getByRole("button", { name: "Cover", exact: true }).click();
  await expect(page.locator(".book-cover")).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
});

test("paper stays unruled and the same size across all forms", async ({ page }) => {
  await page.goto("/a-fantasian-chronicle/?seed=paper");
  await page.evaluate(() => document.fonts.ready);
  const sheet = await page.locator(".folio").boundingBox();
  await expect(page.locator(".folio-body")).toHaveCSS("font-size", "16px");
  const form = page.getByRole("combobox", { name: "Document family" });
  const options = await form
    .locator("option")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("value")).filter(Boolean),
    );
  for (const family of options) {
    await form.selectOption(family!);
    await expect(page.locator(".folio")).toBeVisible();
    const layout = await page.locator(".folio").evaluate(async (node) => {
      await document.fonts.ready;
      const content = node.querySelector(".folio-content")!;
      return {
        surface: getComputedStyle(node).backgroundImage,
        overflow: Math.max(
          node.scrollWidth - node.clientWidth,
          content.scrollWidth - content.clientWidth,
          document.documentElement.scrollWidth - innerWidth,
        ),
      };
    });
    expect(await page.locator(".folio").boundingBox(), family!).toEqual(sheet);
    expect(layout.surface).not.toContain("repeating-");
    expect(layout.overflow, family!).toBeLessThanOrEqual(1);
  }
});

test("long readings scroll to the notes inside the sheet", async ({ page }) => {
  await page.goto("/a-fantasian-chronicle/?seed=reading-3&family=hymn");
  const content = page.locator(".folio-content");
  await expect(content).toBeFocused();
  await page.evaluate(() => document.fonts.ready);
  const sheet = await page.locator(".folio").boundingBox();
  const lastNote = page.locator(".footnote-entry").last();
  await expect(lastNote).toBeAttached();
  await expect(lastNote).not.toBeInViewport();
  await page.keyboard.press("End");
  await expect(lastNote).toBeInViewport();
  expect(await page.locator(".folio").boundingBox()).toEqual(sheet);
  await page.getByRole("button", { name: "Next random page" }).click();
  await expect(content).toHaveJSProperty("scrollTop", 0);
  expect(await page.locator(".folio").boundingBox()).toEqual(sheet);
});

test("the vector binding opens to a seeded, mirrored pixel glyph", async ({
  page,
}) => {
  await page.goto("/a-fantasian-chronicle/");
  await expect(page.locator("svg.cover-art")).toBeVisible();
  await page.locator(".book-cover button").click();
  await expect(page.locator(".controls button")).toHaveText([
    "Open the book to a random page",
    "Next random page",
    "Copy permalink",
  ]);
  const glyph = page.locator(".folio-art canvas");
  const pixels = await glyph.evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const data = canvas
      .getContext("2d")!
      .getImageData(0, 0, width, height).data;
    const colors = new Uint32Array(data.buffer);
    return {
      mirrored: colors.every(
        (color, i) => colors[i + width - 1 - 2 * (i % width)] === color,
      ),
      colors: new Set(colors).size,
      url: canvas.toDataURL(),
    };
  });
  expect(pixels.mirrored).toBe(true);
  expect(pixels.colors).toBeGreaterThan(2);
  await page.reload();
  expect(
    await glyph.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()),
  ).toBe(pixels.url);
  await page.getByRole("button", { name: "Next random page" }).click();
  expect(
    await glyph.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()),
  ).not.toBe(pixels.url);
});
