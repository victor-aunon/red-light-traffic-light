import { test, expect } from "@playwright/test";

test.describe("Full game flow (Red Light, Green Light)", () => {
  test("should allow a player to register, play the game, and exit back to home", async ({
    page,
  }) => {
    // 1. Navigate to the main screen
    await page.goto("/");
    await expect(page).toHaveTitle(/red-light-green-light/i);
    await expect(
      page.getByRole("heading", { name: /Welcome to Red Light 🔴, Green Light 🟢!/i }),
    ).toBeVisible();

    // 2. Enter username and start the game
    const usernameInput = page.locator("#username");
    await expect(usernameInput).toBeVisible();
    await usernameInput.fill("MichiPlayer");

    const startButton = page.getByRole("button", { name: /Start Game/i });
    await expect(startButton).toBeVisible();
    await startButton.click();

    // 3. Verify navigation and loading of the game view
    await expect(page).toHaveURL(/\/game$/);
    await expect(page.getByRole("heading", { name: /Hi MichiPlayer!/i })).toBeVisible();

    // 4. Verify game view elements
    // Exit button with SVG icon in the header
    const exitButton = page.locator(".exit-button");
    await expect(exitButton).toBeVisible();
    await expect(exitButton.locator("svg")).toBeVisible();

    // Instructions banner
    const instructions = page.locator(".instructions-banner");
    await expect(instructions).toBeVisible();
    await expect(instructions).toContainText(
      /Alternate tapping both steps while the traffic light is\s+GREEN/i,
    );

    // Initial traffic light in red state
    const trafficLightSvg = page.locator("app-traffic-light svg");
    await expect(trafficLightSvg).toBeVisible();
    await expect(trafficLightSvg).toHaveClass(/red-on/);

    // Initial scores at 0
    const scoreElement = page.locator(".score strong");
    const highScoreElement = page.locator(".high-score strong");
    await expect(scoreElement).toHaveText("0");
    await expect(highScoreElement).toHaveText("0");

    // Cat paw controls (left and right)
    const leftPawButton = page.locator(".paw-button.left-paw");
    const rightPawButton = page.locator(".paw-button.right-paw");
    await expect(leftPawButton).toBeVisible();
    await expect(rightPawButton).toBeVisible();

    // 5. Play the game: wait for the traffic light to switch to GREEN
    // Traffic light starts in red for ~3 seconds and then turns green
    await expect(trafficLightSvg).toHaveClass(/green-on/, { timeout: 10000 });

    // Take alternating steps with the paws during green light
    // Step 1: Left paw (+1 point)
    await leftPawButton.click();
    await expect(scoreElement).toHaveText("1");
    await expect(instructions).toBeVisible();

    // Step 2: Right paw (+1 point)
    await rightPawButton.click();
    await expect(scoreElement).toHaveText("2");
    await expect(highScoreElement).toHaveText("2");
    await expect(instructions).toBeVisible();

    // Step 3: Left paw (+1 point -> score = 3, which exceeds threshold and hides instructions)
    await leftPawButton.click();
    await expect(scoreElement).toHaveText("3");
    await expect(highScoreElement).toHaveText("3");

    // Verify the instructions banner disappears
    await expect(instructions).toHaveClass(/is-hidden/);
    await expect(instructions).not.toBeVisible();

    // 6. Exit the game using the header icon
    await exitButton.click();

    // Verify navigation back to the home screen
    await expect(page).toHaveURL(/\/$/);
    await expect(usernameInput).toBeVisible();
  });
});
