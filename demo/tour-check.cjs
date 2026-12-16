// Run with Playwright available on NODE_PATH and the local demo login file.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const origin = "https://demotravelumroh.hammad.studio";

async function check() {
  const password = readFileSync(process.argv[2], "utf8").match(/^Password: (.+)$/m)?.[1];
  assert(password);
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(15000);
    await page.goto(origin + "/login");
    assert.equal(new URL(page.url()).origin, origin);
    await page.locator("#email").fill("demo@travel.example");
    await page.locator("#password").fill(password);
    await page.locator("#password").press("Enter");
    await page.waitForURL(origin + "/admin");
    const tour = page.locator(".driver-popover");
    const next = tour.locator(".driver-popover-next-btn");
    const open = page.getByRole("button", { name: "Panduan", exact: true });
    async function walk(count) {
      for (let i = 1; i <= count; i++) {
        await tour.getByText(i + " / " + count, { exact: true }).waitFor();
        const rect = await tour.boundingBox();
        assert(rect && rect.x >= -1 && rect.x + rect.width <= page.viewportSize().width + 1);
        await next.click();
      }
      await tour.waitFor({ state: "hidden" });
      console.log(page.url(), count, "OK");
    }
    await walk(6);
    await page.reload();
    await open.waitFor();
    await page.waitForTimeout(1200);
    assert.equal(await tour.count(), 0);
    await open.click();
    await tour.waitFor();
    await page.keyboard.press("Escape");
    await tour.waitFor({ state: "hidden" });
    await page.goto(origin + "/admin/packages");
    await open.click();
    await walk(3);
    await page.goto(origin + "/admin/jamaah");
    await page.locator('[data-guide="jamaah-menu"]').first().waitFor();
    await open.click();
    await walk(3);
    await page.setViewportSize({ width: 375, height: 760 });
    await page.goto(origin + "/admin/jamaah/BOOK-DEMO-1");
    await open.click();
    await walk(4);
  } finally {
    await browser.close();
  }
}
check().catch(error => { console.error(error.message); process.exitCode = 1; });
