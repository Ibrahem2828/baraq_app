import { existsSync, readFileSync } from "node:fs";

if (existsSync(".env")) {
  readFileSync(".env", "utf8").split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].trim();
    }
  });
}
const environment = process.env.EXPO_PUBLIC_APP_ENV?.trim();
const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

const rejectedValues = ["localhost", "127.0.0.1", "sslip.io", "example-secret", "test-password", ".invalid"];
const fail = (message) => {
  console.error(`Release configuration validation failed: ${message}`);
  process.exitCode = 1;
};

if (!environment || !["development", "staging", "production"].includes(environment)) {
  fail("EXPO_PUBLIC_APP_ENV must be development, staging, or production.");
}

if (!baseUrl) {
  fail("EXPO_PUBLIC_API_BASE_URL is required.");
} else {
  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    fail("EXPO_PUBLIC_API_BASE_URL must be an absolute URL.");
  }

  if (parsed) {
    const value = baseUrl.toLowerCase();
    if ((environment === "production" || environment === "staging") && parsed.protocol !== "https:") {
      fail("staging and production API URLs must use HTTPS.");
    }
    if ((environment === "production" || environment === "staging") && rejectedValues.some((item) => value.includes(item))) {
      fail("production API URL contains a forbidden host or placeholder.");
    }
    const productionHosts = ["baraqapp.com", "www.baraqapp.com", "api.baraqapp.com", "web.baraqapp.com", "dashboard.baraqapp.com"];
    if (environment === "staging" && productionHosts.includes(parsed.hostname.toLowerCase())) {
      fail("staging must use an approved non-production host.");
    }
    if (parsed.username || parsed.password || parsed.search || parsed.hash) {
      fail("API URL must not contain credentials, a query string, or a fragment.");
    }
    if (parsed.pathname !== "/" && parsed.pathname !== "") {
      fail("EXPO_PUBLIC_API_BASE_URL must not include /api/v1 or another path.");
    }
  }
}

Object.keys(process.env)
  .filter((key) => key.startsWith("EXPO_PUBLIC_"))
  .filter((key) => /(SECRET|PASSWORD|TOKEN|PRIVATE|API_KEY)/i.test(key))
  .forEach((key) => fail(`${key} must not be exposed through EXPO_PUBLIC_.`));

if (process.exitCode) {
  process.exit(process.exitCode);
}

console.log(`Release configuration is valid for ${environment}.`);
