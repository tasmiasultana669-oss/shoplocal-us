import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

// The tests run their own copy of the store on different ports (API 4100,
// website 5199) against a separate test database, so they never touch your
// real data and can run while your normal dev servers are open.
const API_PORT = 4100;
const WEB_PORT = 5199;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

if (!TEST_DATABASE_URL) {
  throw new Error("TEST_DATABASE_URL is missing. Copy e2e/.env.example to e2e/.env and fill it in.");
}

const API_URL = `http://localhost:${API_PORT}/api`; // keep in sync with fixtures/data.ts

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.ts",
  // Tests share one database (and its stock levels), so run them one at a time
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"], ["html"]],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Optional: point at an already-installed Chrome
        ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}),
      },
    },
  ],
  webServer: [
    {
      command: "npx tsx src/index.ts",
      cwd: "../server",
      url: `${API_URL}/health`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...(process.env as Record<string, string>),
        DATABASE_URL: TEST_DATABASE_URL,
        PORT: String(API_PORT),
        CLIENT_URL: `http://localhost:${WEB_PORT}`,
        JWT_SECRET: "e2e-test-secret",
        STRIPE_SECRET_KEY: "", // demo payment mode: no real Stripe calls in tests
      },
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      cwd: "../client",
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...(process.env as Record<string, string>),
        VITE_API_URL: API_URL,
      },
    },
  ],
});
