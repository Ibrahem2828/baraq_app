import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const validator = fileURLToPath(new URL("./validate-release-config.mjs", import.meta.url));

function validate(environment, apiUrl) {
  const cwd = mkdtempSync(path.join(os.tmpdir(), "baraq-release-config-"));
  try {
    const env = { ...process.env, EXPO_PUBLIC_APP_ENV: environment };
    for (const key of Object.keys(env)) if (key.startsWith("EXPO_PUBLIC_")) delete env[key];
    env.EXPO_PUBLIC_APP_ENV = environment;
    if (apiUrl !== undefined) env.EXPO_PUBLIC_API_BASE_URL = apiUrl;
    const result = spawnSync(process.execPath, [validator], { cwd, env, stdio: "ignore" });
    if (result.error) throw result.error;
    assert.notEqual(result.status, null);
    return result;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test("staging refuses a missing or production API", () => {
  for (const url of [undefined, "https://api.baraqapp.com", "https://baraqapp.com"]) {
    assert.notEqual(validate("staging", url).status, 0);
  }
});

test("staging accepts a non-production HTTPS origin without making a network request", () => {
  assert.equal(validate("staging", "https://api.staging.example.test").status, 0);
});

test("staging refuses insecure origins and embedded credentials or query values", () => {
  for (const url of ["http://api.staging.example.test", "https://name:secret@api.staging.example.test", "https://api.staging.example.test/?token=x"]) {
    assert.notEqual(validate("staging", url).status, 0);
  }
});

test("production configuration retains its existing HTTPS behavior", () => {
  assert.equal(validate("production", "https://api.baraqapp.com").status, 0);
});

test("all Android test profiles require an externally supplied staging origin", () => {
  const config = JSON.parse(readFileSync(new URL("../eas.json", import.meta.url), "utf8"));
  for (const profile of ["development", "preview", "staging"]) {
    assert.equal(config.build[profile].env.EXPO_PUBLIC_APP_ENV, "staging", profile);
    assert.equal(config.build[profile].env.EXPO_PUBLIC_API_BASE_URL, undefined, profile);
    assert.equal(config.build[profile].environment, "preview", profile);
  }
  assert.equal(config.build.production.env.EXPO_PUBLIC_API_BASE_URL, "https://api.baraqapp.com");
});
