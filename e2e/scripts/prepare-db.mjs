// Applies all database migrations to the TEST database (run once, and again
// after new migrations). Uses TEST_DATABASE_URL from e2e/.env.
import { execSync } from "node:child_process";
import "dotenv/config";

const url = process.env.TEST_DATABASE_URL;
if (!url) {
  console.error("TEST_DATABASE_URL is missing. Add it to e2e/.env (see .env.example).");
  process.exit(1);
}
execSync("npx prisma migrate deploy", {
  cwd: "../server",
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: url },
});
