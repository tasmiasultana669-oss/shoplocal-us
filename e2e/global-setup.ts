import { execSync } from "node:child_process";
import "dotenv/config";

// Runs once before all tests: resets the test database to a known state
// (4 sample products + 1 admin account).
export default function globalSetup() {
  execSync("npm run -s db:reset-test", {
    cwd: "../server",
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
  });
}
