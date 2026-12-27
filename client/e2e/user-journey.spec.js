import { expect, test } from "@playwright/test";

test("candidate completes the primary application journey", async ({ page }) => {
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  const email = `playwright_${Date.now()}@example.com`;
  const password = "Password123!";

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Build interview confidence/i })).toBeVisible();
  await page.getByRole("link", { name: "Create account" }).first().click();
  await page.getByLabel("Full name").fill("Playwright Candidate");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await page.getByRole("link", { name: "Profile" }).first().click();
  await page.getByLabel("Full name").fill("Playwright Updated Candidate");
  await page.getByLabel("Target role").fill("Platform Engineer");
  await page.getByLabel("Professional summary").fill("I build resilient web platforms and measurable product improvements.");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();

  await page.getByRole("link", { name: "Resumes" }).first().click();
  const pdf = Buffer.from("%PDF-1.3\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF");
  await page.locator('input[type="file"]').setInputFiles({ name: "playwright-resume.pdf", mimeType: "application/pdf", buffer: pdf });
  await page.getByRole("button", { name: "Analyze Resume" }).click();
  await expect(page.getByRole("heading", { name: "playwright-resume.pdf" })).toBeVisible();

  await page.getByRole("link", { name: "Interviews" }).first().click();
  await page.getByLabel("Preparation category").selectOption({ label: "Engineering" });
  await page.getByRole("button", { name: /Start AI interview/ }).click();
  await expect(page.getByText("Live session")).toBeVisible();
  await page.getByLabel("Interview answer transcript").fill("I improved a Node and MongoDB API using indexes, caching, tests, and latency measurements.");
  await page.getByRole("button", { name: /Submit answer/ }).click();
  await page.getByRole("button", { name: "End interview" }).click();
  await expect(page.getByText("Interview report", { exact: true })).toBeVisible();

  for (const [link, heading] of [["Coding", "Coding Assessment"], ["Analytics", "Analytics"], ["Reports", "Reports"], ["Settings", "Settings"], ["Notifications", "Notifications"]]) {
    await page.getByRole("link", { name: link }).first().click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }

  await page.goto("/admin");
  await expect(page.getByText("Admin access required.")).toBeVisible();
  await page.getByTitle("Log out").click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  expect(consoleErrors, `Browser console errors:\n${consoleErrors.join("\n")}`).toEqual([]);
});

test("protected routes redirect anonymous visitors", async ({ page }) => {
  await page.goto("/reports");
  await expect(page).toHaveURL(/\/login$/);
});
