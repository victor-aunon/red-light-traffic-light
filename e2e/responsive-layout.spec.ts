import { test, expect } from "@playwright/test";

const testViewports = [
  { name: "Compact Mobile", width: 360, height: 560 },
  { name: "Small Android (360x640)", width: 360, height: 640 },
  { name: "iPhone SE (375x667)", width: 375, height: 667 },
  { name: "iPhone 14 (390x844)", width: 390, height: 844 },
  { name: "Samsung Galaxy S20+ (412x915)", width: 412, height: 915 },
  { name: "Tablet Portrait (768x1024)", width: 768, height: 1024 },
  { name: "Desktop (1280x800)", width: 1280, height: 800 },
];

test.describe("Responsive Layout & Viewport Fitting (100dvh)", () => {
  test("should fit all game content within 100dvh with zero vertical scroll across all viewports", async ({
    page,
  }) => {
    for (const vp of testViewports) {
      // 1. Set explicit viewport dimensions
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // 2. Start game from home view
      await page.goto("/");
      await page.locator("#username").fill(`User_${vp.width}`);
      await page.getByRole("button", { name: "Start Game" }).click();
      await page.waitForURL("**/game");

      // 3. Verify essential game elements are visible within the viewport
      const header = page.locator("header");
      const trafficLight = page.locator("app-traffic-light");
      const leftPaw = page.locator(".paw-button.left-paw");
      const rightPaw = page.locator(".paw-button.right-paw");

      await expect(header).toBeVisible();
      await expect(trafficLight).toBeVisible();
      await expect(leftPaw).toBeVisible();
      await expect(rightPaw).toBeVisible();

      // 4. Measure scroll metrics on document and body
      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        return {
          windowHeight: window.innerHeight,
          docScrollHeight: doc.scrollHeight,
          bodyScrollHeight: document.body.scrollHeight,
          hasVerticalScroll: doc.scrollHeight > window.innerHeight,
        };
      });

      // Assert that document and body do not exceed viewport height (zero vertical scroll)
      expect(
        metrics.hasVerticalScroll,
        `Expected ${vp.name} (${vp.width}x${vp.height}) to have no vertical scroll, but doc.scrollHeight was ${metrics.docScrollHeight}px vs window ${metrics.windowHeight}px`,
      ).toBe(false);
      expect(metrics.docScrollHeight).toBeLessThanOrEqual(metrics.windowHeight);
      expect(metrics.bodyScrollHeight).toBeLessThanOrEqual(metrics.windowHeight);

      // 5. Ensure controls are comfortably positioned within bounds
      const leftPawBox = await leftPaw.boundingBox();
      const rightPawBox = await rightPaw.boundingBox();

      expect(leftPawBox).not.toBeNull();
      expect(rightPawBox).not.toBeNull();

      if (leftPawBox && rightPawBox) {
        expect(leftPawBox.y + leftPawBox.height).toBeLessThanOrEqual(vp.height);
        expect(rightPawBox.y + rightPawBox.height).toBeLessThanOrEqual(vp.height);
      }
    }
  });
});
