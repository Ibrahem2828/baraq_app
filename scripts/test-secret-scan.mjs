import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { openSync, closeSync, readFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = resolve(fileURLToPath(new URL("./secret-scan.mjs", import.meta.url)));

function runScan(setup) {
  const directory = mkdtempSync(join(tmpdir(), "baraq-secret-scan-"));
  try {
    setup(directory);
    // File descriptors preserve both streams even on Windows hosts that deny child pipes.
    const stdout = join(directory, "stdout.log");
    const stderr = join(directory, "stderr.log");
    const out = openSync(stdout, "w");
    const err = openSync(stderr, "w");
    let result;
    try {
      result = spawnSync(process.execPath, [scriptPath], { cwd: directory, stdio: ["ignore", out, err] });
      if (result.error) throw result.error;
    } finally {
      closeSync(out);
      closeSync(err);
    }
    return { status: result.status, stdout: readFileSync(stdout, "utf8"), stderr: readFileSync(stderr, "utf8") };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("passes in a Gitless exported archive with only templates and safe source", () => {
  const result = runScan((directory) => {
    mkdirSync(join(directory, "src"));
    writeFileSync(join(directory, ".env.example"), "DATABASE_URL=" + "postgresql://" + "user:replace-me@" + "example.invalid/db\n");
    writeFileSync(join(directory, "src", "safe.ts"), "export const endpoint = 'https://api.example.invalid';\n");
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Secret scan passed \(no Git metadata/);
});

test("fails in a Gitless archive when a working-tree .env file contains a credential", () => {
  const result = runScan((directory) => {
    writeFileSync(join(directory, ".env.local"), "DATABASE_URL=" + "postgresql://" + "app:real-password@" + "db.example.invalid/app\n");
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\.env\.local: embedded database URL/);
});

test("fails on a public secret variable in source", () => {
  const result = runScan((directory) => {
    mkdirSync(join(directory, "src"));
    writeFileSync(join(directory, "src", "leak.ts"), "EXPO_PUBLIC_" + "API_KEY=live-secret-value\n");
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /public secret variable/);
});

test("fails on committed credential files", () => {
  const result = runScan((directory) => {
    writeFileSync(join(directory, "release.keystore"), "fixture");
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /credential file/);
});
