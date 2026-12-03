import { test, expect } from "@playwright/test";

test.describe("Admin Full CRUD: Inquiries & Routes Management", () => {
  test.beforeEach(async ({ page }) => {
    // Authenticate as staff
    await page.goto("/admin/login");
    await page.fill('input[id="email"]', "admin@example.com");
    await page.fill('input[id="password"]', "adminpassword123");
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/auth/login") && res.status() === 200),
      page.click('button[id="login-submit-btn"]'),
    ]);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator("h1")).toContainText("Staff Overview");
  });

  test("full CRUD on inquiries: log new inquiry, view, edit details, and delete", async ({
    page,
  }) => {
    await page.goto("/admin/inquiries");
    await expect(page.locator("h1")).toContainText("Inquiries Inbox");

    // 1. Create inquiry via modal
    const testName = `Walk-in Guest ${Date.now()}`;
    await page.click("#log-new-inquiry-btn");
    await expect(page.locator("text=Log New Customer Inquiry")).toBeVisible();

    await page.fill('input[placeholder="Full name"]', testName);
    await page.fill('input[placeholder="traveler@example.com"]', "walkin@example.com");
    await page.fill('input[placeholder="+977-..."]', "+977 9800000001");
    await page.fill('input[placeholder="+977-... (for messaging)"]', "+977 9800000002");
    await page.fill('textarea[placeholder*="Record customer"]', "Inquired at Lakeside desk about Poon Hill sunrise trek.");

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes("/api/admin/inquiries") && res.request().method() === "POST" && res.status() === 201,
      ),
      page.click('button:has-text("Save Inquiry")'),
    ]);
    await expect(page.locator("text=Inquiry successfully logged")).toBeVisible({ timeout: 15000 });

    // 2. Open detail page
    const inquiryRow = page.locator("div.p-5", { has: page.locator(`text="${testName}"`) }).first();
    await inquiryRow.locator('a:has-text("Open & Draft")').click();
    await expect(page).toHaveURL(/\/admin\/inquiries\/[a-f0-9-]+/);
    await expect(page.locator("#customer-name-heading")).toContainText(testName, { timeout: 15000 });
    await expect(page.locator("text=+977 9800000002")).toBeVisible({ timeout: 10000 });

    // 3. Edit inquiry details
    await page.click("#edit-inquiry-details-btn");
    await expect(page.locator("text=Edit Customer Inquiry Details")).toBeVisible();
    const updatedName = `${testName} (Updated)`;
    await page.fill('input[value*="Walk-in Guest"]', updatedName);
    await page.click('button:has-text("Update Details")');
    await expect(page.locator("text=Customer details successfully updated")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("#customer-name-heading")).toContainText(updatedName);

    // 4. Delete inquiry
    await page.click("#delete-inquiry-btn");
    await expect(page.locator("text=Delete Inquiry")).toBeVisible();
    await page.click('button:has-text("Delete Permanently")');

    // Should redirect back to inbox and no longer display the inquiry
    await expect(page).toHaveURL(/\/admin\/inquiries$/);
    await expect(page.locator("h1")).toContainText("Inquiries Inbox");
    await expect(page.locator(`text=${updatedName}`)).not.toBeVisible();
  });

  test("full CRUD on routes: create route, manage images, and delete route", async ({
    page,
  }) => {
    await page.goto("/admin/routes");
    await expect(page.locator("h1")).toContainText("Route Management");

    // 1. Create a new trek route
    const uniqueSlug = `test-ridge-${Date.now()}`;
    const testTitle = `Test Ridge Trek ${Date.now()}`;

    await page.click("#create-route-btn");
    await expect(page.locator("text=Create New Trek Route")).toBeVisible();

    await page.fill('input[placeholder="e.g. Annapurna Base Camp Trek"]', testTitle);
    await page.fill('input[placeholder="annapurna-base-camp"]', uniqueSlug);
    await page.fill('input[placeholder*="One-line summary"]', "A picturesque ridge trek test.");
    await page.fill('input[placeholder="Nayapul / Birethanti"]', "Kande");
    await page.click('button:has-text("Create Route")');

    await expect(page.locator("h2", { hasText: testTitle })).toBeVisible({ timeout: 10000 });

    // 2. Open Image Manager for this route
    const routeCard = page.locator("div.rounded-xl", { has: page.locator("h2", { hasText: testTitle }) }).first();
    await routeCard.locator('button[title="Manage Route Images"]').click();
    await expect(page.locator("text=Media Manager")).toBeVisible();

    // Add preset image
    await page.click('button:has-text("+ Mardi Himal")');
    await expect(page.locator('img[alt="Hero Image"], img[alt="Gallery Image"]').first()).toBeVisible({ timeout: 10000 });

    await page.click('button:has-text("Done")');
    await expect(page.locator("text=Media Manager")).not.toBeVisible();

    // 3. Delete Route
    const freshRouteCard = page.locator("div.rounded-xl", { has: page.locator("h2", { hasText: testTitle }) }).first();
    await freshRouteCard.locator('button[title="Delete Route"]').click();
    await expect(page.locator("text=Delete Route")).toBeVisible();
    await page.click('button:has-text("Delete Permanently")');

    await expect(page.locator("text=permanently deleted")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("h2.font-medium", { hasText: testTitle })).not.toBeVisible();
  });
});
