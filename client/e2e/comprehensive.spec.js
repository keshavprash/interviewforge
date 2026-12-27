import { expect, test } from "@playwright/test";

test("admin creates catalog entry and question, user completes full workflow", async ({ page }) => {
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(`PageError: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`ConsoleError: ${message.text()}`);
  });

  const timestamp = Date.now();
  const adminEmail = `admin_${timestamp}@example.com`;
  const userEmail = `user_${timestamp}@example.com`;
  const password = "Password123!";

  // 1. Register admin
  await page.goto("/");
  await page.getByRole("link", { name: "Create account" }).first().click();
  await page.getByLabel("Full name").fill("Admin User");
  await page.getByLabel("Email").fill(adminEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  // 2. Admin logs out and registers a regular user
  await page.getByTitle("Log out").click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("link", { name: "Create account" }).first().click();
  await page.getByLabel("Full name").fill("Regular User");
  await page.getByLabel("Email").fill(userEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  // 3. Regular user logs out, admin logs back in
  await page.getByTitle("Log out").click();
  await page.getByLabel("Email").fill(adminEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  // 4. Admin navigates to admin panel
  await page.getByRole("link", { name: "Admin" }).first().click();
  await expect(page.getByText("Admin Panel", { exact: false })).toBeVisible();

  // 5. Admin creates a catalog entry (category)
  const categoryName = `Engineering_${timestamp}`;
  await page.getByLabel("Catalog type").selectOption("category");
  await page.getByLabel("Catalog name").fill(categoryName);
  await page.getByLabel("Catalog description").fill("Test engineering category");
  await page.getByRole("button", { name: "Add catalog entry" }).click();
  // Wait for the entry to appear in the catalog list
  await expect(page.getByText(categoryName)).toBeVisible({ timeout: 5000 });

  // 6. Admin creates an interview question
  await page.getByLabel("Question type").selectOption("technical");
  await page.getByLabel("Question difficulty").selectOption("medium");
  const questionPrompt = `Test question ${timestamp}`;
  await page.locator('textarea[placeholder="Question prompt"]').fill(questionPrompt);
  await page.getByLabel("Expected keywords").fill("node, express, api");
  await page.getByRole("button", { name: "Add interview question" }).click();
  // Wait for the question to appear
  await expect(page.getByText(questionPrompt)).toBeVisible({ timeout: 5000 });

  // 7. Admin logs out, regular user logs in
  await page.getByTitle("Log out").click();
  await page.getByLabel("Email").fill(userEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  // 8. User updates profile
  await page.getByRole("link", { name: "Profile" }).first().click();
  await page.getByLabel("Full name").fill("Updated Name");
  await page.getByLabel("Target role").fill("Senior Engineer");
  await page.getByLabel("Professional summary").fill("Passionate about scalable systems.");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();

  // 9. User tests settings
  await page.getByRole("link", { name: "Settings" }).first().click();
  await expect(page.getByText("Settings", { exact: true })).toBeVisible();
  // Change password form should be visible for local accounts
  const currentPasswordInput = page.getByLabel("Current password");
  await expect(currentPasswordInput).toBeVisible();

  // 10. User navigates to Analytics
  await page.getByRole("link", { name: "Analytics" }).first().click();
  await expect(page.getByText("Analytics", { exact: true })).toBeVisible();

  // 11. User navigates to Reports
  await page.getByRole("link", { name: "Reports" }).first().click();
  await expect(page.getByText("Reports", { exact: true })).toBeVisible();

  // 12. User navigates to Coding
  await page.getByRole("link", { name: "Coding" }).first().click();
  await expect(page.getByText("Coding Assessment", { exact: false })).toBeVisible();
  // Select first coding challenge if available
  const firstChallenge = page.locator('button:has-text("medium")').first();
  if (await firstChallenge.isVisible()) {
    await firstChallenge.click();
  }

  // 13. Verify no critical console errors
  const criticalErrors = consoleErrors.filter(
    (err) => !err.includes("WebSocket") && !err.includes("Cannot find module") && !err.includes("404")
  );
  expect(
    criticalErrors,
    `Critical browser errors detected:\n${criticalErrors.join("\n")}`
  ).toHaveLength(0);
});

test("user can navigate all pages without auth errors", async ({ page }) => {
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  const email = `nav_${Date.now()}@example.com`;
  const password = "Password123!";

  // Register
  await page.goto("/");
  await page.getByRole("link", { name: "Create account" }).first().click();
  await page.getByLabel("Full name").fill("Nav Test");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  // Test all navigation links
  const navItems = [
    { label: "Dashboard", heading: "Dashboard" },
    { label: "Resumes", heading: "Resume Analyzer" },
    { label: "Interviews", heading: "AI Interview Simulator" },
    { label: "Coding", heading: "Coding Assessment" },
    { label: "Analytics", heading: "Analytics" },
    { label: "Reports", heading: "Reports" },
    { label: "Profile", heading: "Profile" },
    { label: "Settings", heading: "Settings" },
    { label: "Notifications", heading: "Notifications" }
  ];

  for (const item of navItems) {
    await page.getByRole("link", { name: item.label }).first().click();
    await expect(page.getByRole("heading", { name: item.heading })).toBeVisible({ timeout: 5000 });
  }

  expect(consoleErrors).toHaveLength(0);
});
