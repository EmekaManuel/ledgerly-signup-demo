import { defineConfig, devices } from "@playwright/test";

/**
 * Runs against a production build (`pnpm build` first; `pnpm test:e2e` does both).
 * Two servers from the same build: baseline (the weak flow) and the known-good reference.
 */
export const BASELINE_URL = "http://127.0.0.1:4110";
export const REFERENCE_URL = "http://127.0.0.1:4111";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  reporter: [["list"]],
  use: { ...devices["iPhone 13"], browserName: "chromium", viewport: { width: 390, height: 844 } },
  webServer: [
    {
      command: "next start -p 4110 -H 127.0.0.1",
      url: `${BASELINE_URL}/`,
      env: { DEMO_MODE: "1", DEMO_DB_PATH: ".data/e2e-baseline.db" },
      reuseExistingServer: false,
    },
    {
      command: "next start -p 4111 -H 127.0.0.1",
      url: `${REFERENCE_URL}/`,
      env: { DEMO_MODE: "1", DEMO_DB_PATH: ".data/e2e-reference.db", LEDGERLY_SIGNUP: "reference-good" },
      reuseExistingServer: false,
    },
  ],
});
