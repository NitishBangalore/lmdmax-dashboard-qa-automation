const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL;
const APP_USERNAME = process.env.APP_USERNAME;
const APP_PASSWORD = process.env.APP_PASSWORD;

test.beforeAll(() => {
  if (!BASE_URL || !APP_USERNAME || !APP_PASSWORD) {
    throw new Error('Set BASE_URL, APP_USERNAME, and APP_PASSWORD in your environment variables.');
  }
});

async function login(page) {
  await page.goto(`${BASE_URL}/v2/login`, { waitUntil: 'networkidle' });
  await page.locator('input[type="email"], input[name*="email" i], input[placeholder*="email" i]').first().fill(APP_USERNAME);
  await page.locator('input[type="password"]').first().fill(APP_PASSWORD);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.waitForLoadState('networkidle');
}

test.describe('LMDmax Performance Dashboard - Automated Checks', () => {
  test('AT-01: Successful login and navigation to Daily Highlights', async ({ page }) => {
    await login(page);

    // Ensure we are on Daily Highlights (navigate via tab if landing on another route)
    const dailyHighlightsTab = page.getByText(/daily highlights/i).first();
    await expect(dailyHighlightsTab).toBeVisible({ timeout: 15000 });
    await dailyHighlightsTab.click();

    // Verify Daily Highlights core metric sections render
    await expect(page.getByText(/safety/i).first()).toBeVisible();
    await expect(page.getByText(/team/i).first()).toBeVisible();
    await expect(page.getByText(/quality/i).first()).toBeVisible();
  });

  test('AT-02: Date-range selection applies filter and verifies resulting data or empty state', async ({ page }) => {
    await login(page);

    const dailyHighlightsTab = page.getByText(/daily highlights/i).first();
    await expect(dailyHighlightsTab).toBeVisible({ timeout: 15000 });
    await dailyHighlightsTab.click();

    // Locate date-range selector control
    const dateSelector = page.locator('[class*="date"], [data-testid*="date"], button:has-text("2026"), input[placeholder*="date" i]').first();
    await expect(dateSelector).toBeVisible({ timeout: 15000 });
    await dateSelector.click();

    // Select an available date/range option from the opened picker
    const selectableDay = page.locator('[role="gridcell"]:not([aria-disabled="true"]), .react-datepicker__day:not(.react-datepicker__day--disabled)').first();
    if (await selectableDay.isVisible()) {
      await selectableDay.click();
      const secondDay = page.locator('[role="gridcell"]:not([aria-disabled="true"]), .react-datepicker__day:not(.react-datepicker__day--disabled)').nth(4);
      if (await secondDay.isVisible()) {
        await secondDay.click();
      }
    }

    // Verify either populated metric digits OR explicit empty-state messaging renders
    const validStateIndicator = page
      .locator('text=/No Data Found|No Data Available|\\b00\\b|\\d+(\\.\\d+)?/')
      .first();
    await expect(validStateIndicator).toBeVisible({ timeout: 15000 });
  });
});
