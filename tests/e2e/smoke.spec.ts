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
  await expect(page.locator(".footnote-entry").first()).toBeVisible();
  const font = await page
    .locator(".footnote-entry")
    .first()
    .evaluate((node) => getComputedStyle(node).fontFamily);
  expect(font).toContain("Chronicle Hand");
  await page.locator(".note-return").first().press("Enter");
  await expect(marker).toBeFocused();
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
      gothique: document.fonts.check('16px "Chronicle Hand Gothique"'),
    };
  });
  expect(fontStatus).toEqual({
    printed: true,
    alternate: true,
    cover: true,
    achilles: true,
    deigratt: true,
    gothique: true,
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
      await canvases.nth(index).evaluate((node) =>
        getComputedStyle(node).imageRendering,
      ),
    ).toBe("pixelated");
  }
  const decoratedText = (await page.locator(".filigree-inline").innerText()).trim();
  expect(decoratedText.length).toBeGreaterThan(4);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".folio")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
