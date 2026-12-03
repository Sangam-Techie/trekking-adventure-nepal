import { test, expect } from "@playwright/test";

test.describe("Phase 4 — Booking Gateway Isolation & Admin Access", () => {
  test("public site has zero booking links in nav, footer, or sitemap", async ({ page }) => {
    // 1. Visit Home Page
    await page.goto("/");
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator('header a[href*="booking"]')).toHaveCount(0);
    await expect(page.locator('footer a[href*="booking"]')).toHaveCount(0);

    // 2. Visit Sitemap endpoint
    const sitemapRes = await page.request.get("http://localhost:3000/sitemap.xml");
    expect(sitemapRes.ok()).toBeTruthy();
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).not.toContain("/booking");
  });

  test("public /api/bookings returns 404 when ENABLE_BOOKING=false", async ({ page }) => {
    const res = await page.request.post("http://127.0.0.1:8000/api/bookings", {
      data: {
        trek_route_id: "00000000-0000-0000-0000-000000000000",
        customer_email: "test@example.com",
        payment_provider: "swift_wire",
        amount_usd: 1000.0,
      },
    });
    expect(res.status()).toBe(404);
  });

  test("authenticated admin can access /admin/bookings view", async ({ page }) => {
    // 1. Visit Login
    await page.goto("/admin/login");
    await page.fill('input[id="email"]', "admin@example.com");
    await page.fill('input[id="password"]', "adminpassword123");
    await page.click('button[id="login-submit-btn"]');

    // 2. Redirected to /admin
    await expect(page).toHaveURL(/\/admin$/);

    // 3. Click Bookings Nav item
    const bookingsNav = page.locator('a[href="/admin/bookings"]');
    await expect(bookingsNav).toBeVisible();
    await bookingsNav.click();

    // 4. Verify Bookings Page
    await expect(page).toHaveURL(/\/admin\/bookings/);
    await expect(page.locator("h1")).toContainText("Bookings & Payments");
    await expect(page.locator("text=Public Gateway: Offline")).toBeVisible();
    await expect(page.locator("#payment-status-filter")).toBeVisible();
    await expect(page.locator("#payment-provider-filter")).toBeVisible();
  });
});
