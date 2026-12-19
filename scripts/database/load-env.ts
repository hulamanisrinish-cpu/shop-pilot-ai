import { config } from "dotenv";

let loaded = false;

// Standalone database scripts run through tsx and do not get Next.js env loading.
// Load .env.local once before any connection. Existing process env values win.
export function loadDatabaseEnv(): void {
  if (loaded) return;
  loaded = true;
  config({ path: ".env.local", quiet: true });
}
