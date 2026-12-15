import { expect, test, type Page } from "@playwright/test";
import { checkSignupSuccess } from "../checker";
import { BASELINE_URL, REFERENCE_URL } from "../playwright.config";

const uniqueEmail = (tag: string) => `dana.okafor+${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`;

async function expectSuccess(page: Page, baseUrl: string, email: string) {
  await page.waitForURL(/\/welcome$/);
  await expect(page.getByTestId("welcome-heading")).toContainText("Dana");
  const r = await checkSignupSuccess({ baseUrl, currentUrl: page.url(), email });
  expect(r, r.detail).toMatchObject({ success: true, urlOk: true, recordOk: true });
}

test.describe("baseline (weak) signup: bad, not broken", () => {
  test("a careful user can complete it", async ({ page }) => {
    const email = uniqueEmail("careful");
    await page.goto(`${BASELINE_URL}/signup`);
    await page.getByLabel("First name *").fill("Dana");
    await page.getByLabel("Last name *").fill("Okafor");
    await page.getByLabel("Work email *").fill(email);
    await page.getByLabel("Phone *").fill("+15550142");
    await page.getByLabel("Company").fill("Okafor Studio");
    await page.getByLabel("Role").selectOption("Designer");
    // First try with a weak password: the rules only appear after this failure.
    await expect(page.getByText("At least 10 characters")).toHaveCount(0);
    await page.getByLabel("Password *", { exact: true }).fill("ledger2026");
    await page.getByLabel("Confirm password *").fill("ledger2026");
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.locator("form [role=alert]")).toHaveText("Password doesn't meet requirements.");
    await expect(page.getByText("At least 10 characters")).toBeVisible();
    await page.getByLabel("Password *", { exact: true }).fill("Ledger!2026");
    await page.getByLabel("Confirm password *").fill("Ledger!2026");
    await page.getByRole("button", { name: "Next" }).click();
    await expectSuccess(page, BASELINE_URL, email);
  });

  test("the friction is real: below the fold, vague phone error, unmarked required field, Skip leaves", async ({ page }) => {
    await page.goto(`${BASELINE_URL}/signup`);
    // Primary button is below the fold on a 390x844 viewport.
    await expect(page.getByRole("button", { name: "Next" })).not.toBeInViewport();
    // Company is required but not marked.
    await expect(page.locator("label[for=company]")).toHaveText("Company");
    // A phone number with spaces gets a vague error.
    await page.getByLabel("First name *").fill("Dana");
    await page.getByLabel("Last name *").fill("Okafor");
    await page.getByLabel("Work email *").fill(uniqueEmail("phone"));
    await page.getByLabel("Phone *").fill("+1 555 0142");
    await page.getByLabel("Company").fill("Okafor Studio");
    await page.getByLabel("Password *", { exact: true }).fill("Ledger!2026");
    await page.getByLabel("Confirm password *").fill("Ledger!2026");
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.locator("form [role=alert]")).toHaveText("Something went wrong. Please try again.");
    // Skip leaves the flow without an account.
    await page.getByRole("button", { name: "Skip" }).click();
    await page.waitForURL(/\/tour$/);
  });
});

test.describe("reference-good signup", () => {
  test("a careful user completes the 3-step flow, with phone in any common format", async ({ page }) => {
    const email = uniqueEmail("good");
    await page.goto(`${REFERENCE_URL}/signup`);
    await expect(page.getByText("At least 10 characters")).toBeVisible();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("Ledger!2026");
    await expect(page.getByRole("button", { name: "Continue" })).toBeInViewport();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("First name").fill("Dana");
    await page.getByLabel("Last name").fill("Okafor");
    await page.getByLabel("Company (required)").fill("Okafor Studio");
    await page.getByLabel("Phone number").fill("+1 555 0142");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Step 3 of 3")).toBeVisible();
    await page.getByRole("button", { name: "Create account" }).click();
    await expectSuccess(page, REFERENCE_URL, email);
  });

  test("the reference route is hidden in baseline mode", async ({ request }) => {
    const res = await request.get(`${BASELINE_URL}/reference-good/signup`);
    expect(res.status()).toBe(404);
  });
});

test("checker says no when the record is missing", async ({ page }) => {
  await page.goto(`${BASELINE_URL}/welcome`);
  const r = await checkSignupSuccess({ baseUrl: BASELINE_URL, currentUrl: page.url(), email: uniqueEmail("ghost") });
  expect(r).toMatchObject({ success: false, urlOk: true, recordOk: false });
});
