import { test, expect } from "@playwright/test";

test.describe("Phase 2 — Admin Dashboard & AI HITL Workflow", () => {
  test("unauthenticated visitor to /admin is redirected to /admin/login", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator("h1")).toContainText("Staff Portal Login");
  });

  test("full admin login, inquiry review, AI draft generation, edit, and HITL approval", async ({
    page,
  }) => {
    // 0. Seed a fresh inquiry for this test run
    const testTravelerName = `Playwright Traveler ${Date.now()}`;
    const createRes = await page.request.post("http://127.0.0.1:8000/api/inquiries", {
      data: {
        trek_route_slug: "annapurna-base-camp",
        name: testTravelerName,
        email: "traveler@example.com",
        phone: "+977 9800000000",
        message: "Can we customize the ABC trek to 6 days for a couple in October?",
        group_size: 2,
        preferred_dates: "October 2026",
      },
    });
    expect(createRes.ok()).toBeTruthy();
    const createdInquiry = await createRes.json();

    // 1. Visit Login Page
    await page.goto("/admin/login");
    await expect(page.locator("h1")).toContainText("Staff Portal Login");

    // 2. Perform Login with seeded admin credentials
    await page.fill('input[id="email"]', "admin@example.com");
    await page.fill('input[id="password"]', "adminpassword123");
    await page.click('button[id="login-submit-btn"]');

    // 3. Should redirect to /admin dashboard
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("h1")).toContainText("Staff Overview");
    await expect(page.locator("#dashboard-stats-widget")).toBeVisible();

    // 4. Navigate to Inquiries Inbox
    await page.click('a[href="/admin/inquiries"]');
    await expect(page).toHaveURL(/\/admin\/inquiries/);
    await expect(page.locator("h1")).toContainText("Inquiries Inbox");

    // 5. Click the "Open & Draft" button for our newly created inquiry
    const openBtn = page.locator(`a[href="/admin/inquiries/${createdInquiry.id}"]`);
    await expect(openBtn).toBeVisible({ timeout: 10000 });
    await openBtn.click();

    // 6. On Inquiry Detail page
    await expect(page.locator("#customer-name-heading")).toBeVisible();
    await expect(page.locator("#customer-name-heading")).toContainText(testTravelerName);
    await expect(page.locator("#audit-trail-widget")).toBeVisible();

    // 7. Generate AI Draft
    const generateBtn = page.locator("#generate-ai-draft-btn");
    await expect(generateBtn).toBeVisible();
    await generateBtn.click();

    // Verify textarea populated with draft
    const draftTextarea = page.locator("#draft-textarea");
    await expect(draftTextarea).toBeVisible({ timeout: 30000 });
    const initialText = await draftTextarea.inputValue();
    expect(initialText.length).toBeGreaterThan(20);

    // 8. Edit Draft
    const additionalNote = "\n\nNote: We have reserved experienced certified Sherpa guides for your dates.";
    await draftTextarea.fill(initialText + additionalNote);

    const saveBtn = page.locator("#save-draft-btn");
    await expect(saveBtn).toBeEnabled();
    await saveBtn.click();

    // 9. Approve Draft (The Human-In-The-Loop Gate)
    const approveBtn = page.locator("#approve-draft-btn");
    await expect(approveBtn).toBeVisible();
    await approveBtn.click();

    // 10. Verify Approval State Confirmed
    await expect(page.locator("#approval-confirmed-badge")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("#approval-confirmed-badge")).toContainText("Approved on");

    // Audit trail should reflect the approval
    await expect(page.locator("#audit-trail-widget")).toContainText("approved");

    // 11. Send Approved Reply
    const sendBtn = page.locator("#send-draft-btn");
    await expect(sendBtn).toBeVisible();
    await sendBtn.click();

    // Verify Sent Badge Confirmed
    await expect(page.locator("#sent-confirmed-badge")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("#sent-confirmed-badge")).toContainText("Sent on");
    await expect(page.locator("#dispatch-details-badge")).toBeVisible();
    await expect(page.locator("#dispatch-details-badge")).toContainText("traveler@example.com");

    // 12. Navigate to /admin/routes
    await page.click('a[href="/admin/routes"]');
    await expect(page).toHaveURL(/\/admin\/routes/);
    await expect(page.locator("h1")).toContainText("Route Management");
    await expect(page.locator("text=Annapurna Base Camp Trek")).toBeVisible();
  });
});
