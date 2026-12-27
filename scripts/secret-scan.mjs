import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const ignoredDirectories = new Set([".git", "node_modules", ".expo", ".expo-shared", ".expo-export-check"]);
const textExtensions = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs", ".json", ".yml", ".yaml", ".md", ".txt", ".py", ".toml"]);
const patterns = [
  { kind: "private key", expression: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { kind: "public secret variable", expression: /EXPO_PUBLIC_[A-Z0-9_]*(?:SECRET|PASSWORD|TOKEN|PRIVATE|API_KEY)[A-Z0-9_]*\s*=/i },
  { kind: "embedded database URL", expression: /(?:postgres(?:ql)?|mysql):\/\/[^\s"']+:[^\s"']+@/i },
];
const findings = [];

const addFinding = (file, kind, detail) => findings.push({ file: relative(root, file), kind, detail });

function isGitRepository() {
  try {
    const output = execFileSync("git", ["rev-parse", "--is-inside-work-tree"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return output.trim() === "true";
  } catch {
    return false;
  }
}

function scanTextFile(path) {
  const content = readFileSync(path, "utf8");
  patterns.forEach(({ kind, expression }) => {
    if (expression.test(content)) addFinding(path, kind, "pattern detected");
  });
}

const inGitRepository = isGitRepository();
// In an exported archive without .git we cannot ask Git whether environment files
// are tracked, so scan working-tree .env files directly instead of failing solely
// because metadata is absent. In a Git checkout, tracked env files are checked below.
const scanEnvFilesDirectly = !inGitRepository;

const walk = (directory) => {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    const info = statSync(path);
    if (info.isDirectory()) {
      if (!ignoredDirectories.has(entry)) walk(path);
      continue;
    }

    const fileName = entry.toLowerCase();
    const isEnvFile = fileName === ".env" || fileName.startsWith(".env.");
    if (isEnvFile) {
      if (fileName === ".env.example") continue;
      if (scanEnvFilesDirectly) scanTextFile(path);
      continue;
    }

    if (/\.(pem|key|p12|keystore)$/i.test(entry)) {
      addFinding(path, "credential file", entry);
      continue;
    }

    const extension = entry.slice(entry.lastIndexOf("."));
    if (!textExtensions.has(extension)) continue;
    scanTextFile(path);
  }
};

walk(root);

if (inGitRepository) {
  try {
    const trackedEnvFiles = execFileSync("git", ["ls-files", "--", ".env", ".env.*"], { encoding: "utf8" })
      .split(/\r?\n/)
      .filter(Boolean)
      .filter((file) => file !== ".env.example");
    trackedEnvFiles.forEach((file) => addFinding(join(root, file), "tracked environment file", file));
  } catch (error) {
    // git ls-files exits with code 1 when no matching files are tracked.
    const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
    if (status !== 1) {
      addFinding(root, "git check", "unable to verify tracked environment files");
    }
  }
}

if (findings.length) {
  console.error("Secret scan failed. Sensitive values are intentionally redacted.");
  findings.forEach((finding) => console.error(`- ${finding.file}: ${finding.kind} (${finding.detail})`));
  process.exit(1);
}

console.log(
  scanEnvFilesDirectly
    ? "Secret scan passed (no Git metadata; scanned working-tree .env files directly)."
    : "Secret scan passed.",
);
