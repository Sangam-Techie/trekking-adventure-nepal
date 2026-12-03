import { test, expect } from "@playwright/test";

test.describe("Public Site & Customer Experience", () => {
  test("browsing routes catalog and filtering", async ({ page }) => {
    await page.goto("/routes");
    await expect(page.locator("h1")).toBeVisible();

    // Check that routes are rendered
    const routeCards = page.locator("article, .route-card, a[href^='/routes/']");
    await expect(routeCards.first()).toBeVisible({ timeout: 10000 });
  });

  test("route detail page displays itinerary and facts", async ({ page }) => {
    await page.goto("/routes/annapurna-base-camp");
    await expect(page.locator("h1")).toContainText("Annapurna Base Camp");

    // Check key milestones
    await expect(page.locator("text=Day-by-Day Itinerary")).toBeVisible();
    await expect(page.locator("text=Group Size Pricing Bands")).toBeVisible();
    await expect(page.locator("text=Permits Required for This Trek")).toBeVisible();
  });

  test("customer inquiry submission with validation and success confirmation", async ({ page }) => {
    await page.goto("/inquire");
    await expect(page.locator("h1")).toContainText("Plan Your Himalayan Trek");

    // Attempt submission with empty fields (triggers validation)
    await page.click('button[type="submit"]');
    await expect(page.locator("text=Please enter your full name")).toBeVisible();

    // Fill form
    const uniqueEmail = `traveler-${Date.now()}@example.com`;
    await page.fill('input[id="inquiry-name"]', "Kiran Sharma");
    await page.fill('input[id="inquiry-email"]', uniqueEmail);
    await page.fill('input[id="inquiry-phone"]', "+977 9812345678");
    await page.fill('textarea[id="inquiry-message"]', "Looking for an 8-day guided expedition in autumn for 2 people.");

    // Submit
    await page.click('button[type="submit"]');

    // Verify success confirmation
    await expect(page.locator("text=Namaste! We have received your inquiry")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("text=Inquiry Reference:")).toBeVisible();
  });
});
