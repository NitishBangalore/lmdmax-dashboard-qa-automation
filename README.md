
# Performance Dashboard QA Evaluation — Playwright Automation Track

Read-only automated UI checks built with **Playwright** covering authentication, navigation to **Daily Highlights**, and **date-range selection** validation.

## Automated Checks Included (`tests/dashboard.spec.js`)
1. **AT-01 — Login & Daily Highlights Navigation:** Authenticates via environment variables, navigates to **Daily Highlights**, and verifies core metric sections (**Safety**, **Team**, **Quality**) render cleanly.
2. **AT-02 — Date-Range Selection & State Validation:** Opens the date-range picker on **Daily Highlights**, applies a date selection, and verifies that either populated metrics or valid empty/zero states (`00`, `No Data Found`, `No Data Available`) are displayed.

## Prerequisites
- **Node.js** (v18 or higher)
- **npm**

## Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```

2. **Install dependencies and Playwright Chromium browser:**
   ```bash
   npm install
   npx playwright install chromium
   ```

3. **Configure environment variables:**
   Copy the example environment file to create your local `.env` file (excluded from Git via `.gitignore`):
   ```bash
   cp .env.example .env
   ```
   Open `.env` and populate your read-only credentials:
   ```env
   BASE_URL=https://lmdmax.com
   APP_USERNAME=<your-read-only-username>
   APP_PASSWORD=<your-read-only-password>
   ```

## Running the Tests

- **Run headless (default):**
  ```bash
  npx playwright test
  ```

- **Run in headed mode (watch browser execution):**
  ```bash
  npx playwright test --headed
  ```

- **View the HTML test report:**
  ```bash
  npx playwright show-report
  ```

## Assessment Boundaries & Security
- **Strictly Read-Only:** Tests only authenticate, navigate views, and inspect read-only UI states without creating, modifying, or deleting records.
- **Credential Safety:** No credentials or tokens are hardcoded in the repository; all sensitive values are injected at runtime via environment variables.
