import fs from "fs";
import path from "path";

// previewServices returns a fixed, invented summary about cell biology. It
// exists so the journey can be demonstrated without a server. If a screen ever
// imported it, a student would be shown fabricated lecture content as if the
// assistant had produced it from their own file, so nothing outside a test may.
const sourceRoot = path.join(__dirname, "..", "..");

const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });

describe("preview lecture services", () => {
  it("are never imported by shipping code", () => {
    const offenders = walk(sourceRoot).filter((file) => {
      if (/\.test\.tsx?$/.test(file) || file.includes("__tests__")) return false;
      if (file.endsWith(path.join("firstLecture", "previewServices.ts"))) return false;
      return /previewServices|previewLectureServices/.test(fs.readFileSync(file, "utf8"));
    });
    expect(offenders.map((f) => path.relative(sourceRoot, f))).toEqual([]);
  });
});
