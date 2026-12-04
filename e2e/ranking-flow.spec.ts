import { test as base, expect } from "@playwright/test";

export interface RankingPlayerFixture {
  username: string;
  score: number;
  highScore: number;
}

export const mockRankingPlayers: RankingPlayerFixture[] = [
  { username: "CheetahSpeed", score: 0, highScore: 150 },
  { username: "FlashPaw", score: 0, highScore: 120 },
  { username: "NinjaCat", score: 0, highScore: 90 },
  { username: "PussInBoots", score: 0, highScore: 60 },
  { username: "LazyWhiskers", score: 0, highScore: 30 },
];

// Extend Playwright test with fixture to populate localStorage ranking data
export const test = base.extend<{ populatedRanking: RankingPlayerFixture[] }>({
  populatedRanking: async ({ page }, use) => {
    // Populate localStorage with fixture data before any page script executes
    await page.addInitScript((players) => {
      window.localStorage.setItem("traffic-light-game-players", JSON.stringify(players));
    }, mockRankingPlayers);

    await use(mockRankingPlayers);
  },
});

test.describe("Ranking Flow", () => {
  test("should view rankings from home screen", async ({ page, populatedRanking }) => {
    // 1. Visit home page
    await page.goto("/");
    await expect(page).toHaveTitle(/red-light-green-light/i);

    // 2. Click on View Ranking button
    const viewRankingButton = page.getByRole("button", { name: /View Ranking/i });
    await expect(viewRankingButton).toBeVisible();
    await viewRankingButton.click();

    // 3. Verify navigation to /ranking
    await expect(page).toHaveURL(/\/ranking$/);
    await expect(page.getByRole("heading", { name: /Hall of Fame/i })).toBeVisible();

    // 4. Verify all fixture players are displayed in ranking table in correct order
    const rows = page.locator("table tbody tr");
    await expect(rows).toHaveCount(populatedRanking.length);

    // Check 1st position (Gold medal)
    await expect(rows.nth(0)).toContainText("🥇");
    await expect(rows.nth(0)).toContainText("CheetahSpeed");
    await expect(rows.nth(0)).toContainText("150 pts");

    // Check 2nd position (Silver medal)
    await expect(rows.nth(1)).toContainText("🥈");
    await expect(rows.nth(1)).toContainText("FlashPaw");
    await expect(rows.nth(1)).toContainText("120 pts");

    // Check 3rd position (Bronze medal)
    await expect(rows.nth(2)).toContainText("🥉");
    await expect(rows.nth(2)).toContainText("NinjaCat");
    await expect(rows.nth(2)).toContainText("90 pts");

    // Check 4th position
    await expect(rows.nth(3)).toContainText("#4");
    await expect(rows.nth(3)).toContainText("PussInBoots");
    await expect(rows.nth(3)).toContainText("60 pts");

    // 5. Navigate back to home
    const backButton = page.getByRole("button", { name: /Go back to home/i });
    await expect(backButton).toBeVisible();
    await backButton.click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("#username")).toBeVisible();
  });

  test("should view rankings from game view", async ({ page, populatedRanking }) => {
    // 1. Visit home and start game as a new or existing player
    await page.goto("/");
    await page.locator("#username").fill("ActivePlayer");
    await page.getByRole("button", { name: /Start Game/i }).click();

    // 2. Verify game view is loaded
    await expect(page).toHaveURL(/\/game$/);
    await expect(page.getByRole("heading", { name: /Hi ActivePlayer!/i })).toBeVisible();

    // 3. Click ranking navigation button in game view header
    const rankingNavButton = page.locator('.nav-button[title="View ranking"]');
    await expect(rankingNavButton).toBeVisible();
    await rankingNavButton.click();

    // 4. Verify navigation to /ranking
    await expect(page).toHaveURL(/\/ranking$/);
    await expect(page.getByRole("heading", { name: /Hall of Fame/i })).toBeVisible();

    // 5. Verify ranking table displays fixture entries
    const rows = page.locator("table tbody tr");
    await expect(rows.first()).toContainText(populatedRanking[0].username);
    await expect(rows.first()).toContainText(`${populatedRanking[0].highScore} pts`);

    // 6. Go back to home
    const backButton = page.getByRole("button", { name: /Go back to home/i });
    await expect(backButton).toBeVisible();
    await backButton.click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("#username")).toBeVisible();
  });
});
