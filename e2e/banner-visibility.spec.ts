import { test, expect } from "@playwright/test";

test.describe("SIPESDEV banner visibility on mobile", () => {
  test("banner top edge is within the visible viewport on page load", async ({
    page,
  }) => {
    await page.goto("/");

    const banner = page.locator("pre").first();
    await expect(banner).toBeVisible();

    const bannerTop = await banner.evaluate(
      (el) => el.getBoundingClientRect().top,
    );
    expect(bannerTop).toBeGreaterThanOrEqual(0);
  });

  test("terminal container uses h-dvh, not h-screen", async ({ page }) => {
    await page.goto("/");

    const termRoot = page.locator("div.overflow-y-auto.bg-mb-bg").first();
    await expect(termRoot).toBeAttached();
    await expect(termRoot).toHaveClass(/\bh-dvh\b/);
    await expect(termRoot).not.toHaveClass(/\bh-screen\b/);
  });

  test("banner does not require horizontal scroll at mobile widths", async ({
    page,
  }) => {
    await page.goto("/");

    const banner = page.locator("pre").first();
    await expect(banner).toBeVisible();

    const { scrollWidth, clientWidth } = await banner.evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
});
