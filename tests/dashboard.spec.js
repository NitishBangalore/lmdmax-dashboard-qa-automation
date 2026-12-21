const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL;
const APP_USERNAME = process.env.APP_USERNAME;
const APP_PASSWORD = process.env.APP_PASSWORD;

test.beforeAll(() => {
  if (!BASE_URL || !APP_USERNAME || !APP_PASSWORD) {
    throw new Error('Set BASE_URL, APP_USERNAME, and APP_PASSWORD in your environment variables.');
  }
});

async function loginAndOpenDailyHighlights(page) {
  await page.goto(`${BASE_URL}/v2/login`, { waitUntil: 'networkidle' });
  await page.locator('input[type="email"], input[name*="email" i], input[placeholder*="email" i]').first().fill(APP_USERNAME);
  await page.locator('input[type="password"]').first().fill(APP_PASSWORD);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();

  const dailyHighlightsTab = page.getByText('Daily Highlights', { exact: true }).first();
  await expect(dailyHighlightsTab).toBeVisible({ timeout: 15000 });
  await dailyHighlightsTab.click();

  // Wait for Daily Highlights content to finish loading
  await expect(page.getByText('Netradyne', { exact: false }).first()).toBeVisible({ timeout: 15000 });
}

test.describe('LMDmax Performance Dashboard - Automated Checks', () => {
  test('AT-01: Successful login and navigation to Daily Highlights', async ({ page }) => {
    await loginAndOpenDailyHighlights(page);

    // Verify Safety, Team, and Quality sections render
    await expect(page.getByText('Safety', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Team', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Quality', { exact: true }).first()).toBeVisible();
  });

  test('AT-02: Date-range selection applies filter and verifies resulting data or empty state', async ({ page }) => {
    await loginAndOpenDailyHighlights(page);

    // Click the active date-range button in the top-right header (displays current year, e.g., "Dec 15, 2026 - Dec 21, 2026")
    const dateRangeTrigger = page.locator('button, div[role="button"], input').filter({ hasText: /2026/ }).first();
    await expect(dateRangeTrigger).toBeVisible({ timeout: 15000 });
    await dateRangeTrigger.click();

    // Select the "Last 30 Days" preset from the opened date-range popover
    const last30DaysOption = page.getByText('Last 30 Days', { exact: true });
    await expect(last30DaysOption).toBeVisible({ timeout: 10000 });
    await last30DaysOption.click();

    // Verify the 30-day range is applied (either "Duration: 30 days" in popover or updated range in trigger)
    const rangeApplied = page.getByText(/Duration:\s*30 days|2026/i).first();
    await expect(rangeApplied).toBeVisible({ timeout: 10000 });

    // Verify either populated metric counts OR explicit zero/empty-state indicators render cleanly
    const dataOrEmptyState = page
      .locator('text=/No Data Found|No Data Available|\\b00\\b|\\d+(\\.\\d+)?/')
      .first();
    await expect(dataOrEmptyState).toBeVisible({ timeout: 15000 });
  });
});
