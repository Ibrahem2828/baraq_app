import { claim, history, linkedResult, minutes, nextCard, plain, positive, studyContent, tokenLabel } from "./content";
import { inferMimeType, MAX_SOURCE_FILE_SIZE_BYTES, sourceFileError, sourceUploadLimit } from "../sources/utils/sourceFormatters";

const job = { public_id: "11111111-1111-4111-b111-111111111111", source: 2, status: "completed",
  created_at: "2026-01-01T00:00:00Z", character: "kholasa", result_type: "summary", result_id: "5" };

test("history is scoped, valid and duplicate-free", () => {
  expect(history([job, job, {}, { ...job, public_id: "../../" }], "kholasa", "source", 2)).toEqual([job]);
  expect(history([job], "khota")).toEqual([]);
  expect(history([job], "kholasa", "collection", 2)).toEqual([]);
  expect(history([job], "rasheed")).toEqual([]);
  expect(linkedResult(job, 5)).toBe(true);
  expect(linkedResult({ ...job, status: "processing" }, 5)).toBe(false);
  expect(linkedResult(job, 4)).toBe(false);
});

test("only authoritative ids open and only existing answers become cards", () => {
  const parsed = studyContent({ collection: 4, key_points: [
    { text: "توازن · Balance", source_id: 1 }, { point: "other", source_id: 9 },
  ], source_references: [{ source_id: 1, page: 9 }, { source_id: 7, title: "external" }],
  important_terms: [{ term_ar: "توازن", term_en: "Balance" }],
  review_questions: ["سؤال للمراجعة", { question: "Q", answer: "A" }] },
  { flashcards: [{ front: "Q", back: "A" }, { front: "B", back: "C" }] }, [{ id: 1 }]);
  expect(parsed.points.map(p => p.linked)).toEqual([1, undefined]);
  expect(parsed.references.map(p => p.linked)).toEqual([1, undefined]);
  expect(parsed.terms[0].label).toBe("توازن · Balance");
  expect(parsed.cards).toHaveLength(2);
  expect(parsed.questions).toEqual(["سؤال للمراجعة"]);
  expect(nextCard(1, 2, 1)).toBe(0);
  expect(nextCard(0, 2, -1)).toBe(1);
});

test("ignores malformed content and does not infer missing token values", () => {
  expect(studyContent({ key_points: {}, review_questions: [null, {}, 1] }, null).cards).toEqual([]);
  expect(studyContent({ source: 5, key_points: [{ text: "x", source_id: "../5" }] }, {}).points[0].linked).toBeUndefined();
  expect(plain("a\u202Eb")).toBe("ab");
  expect(plain({ html: "<b>test</b>" })).toBe("");
  expect(tokenLabel(null, 0)).toBe("");
  expect(tokenLabel(0, 0)).toContain("0");
  expect(positive("1e3")).toBeUndefined();
  expect(minutes("٦٠")).toBe(60);
  expect(minutes("721")).toBeUndefined();
});

test.each(["pdf", "txt", "docx", "pptx", "mp3", "m4a", "wav"])("validates %s uploads", ext => {
  const name = "ملف." + ext;
  const file = { name, size: MAX_SOURCE_FILE_SIZE_BYTES, uri: "file:///cache/file", mimeType: inferMimeType(name) };
  expect(sourceFileError(file)).toBe("");
  expect(sourceFileError(file, file.size - 1)).toBeTruthy();
  for (const change of [{ size: 0 }, { size: null }, { size: file.size + 1 }, { name: "../bad.pdf" },
    ...["exe", "doc", "ppt", "jpg", "png"].map(ext => ({ name: "file." + ext, mimeType: null })), { uri: "https://example.invalid" }, { mimeType: "image/svg+xml" }]) {
    expect(sourceFileError({ ...file, ...change })).toBeTruthy();
  }
});

test("enforces the 50 MiB backend ceiling and lower plan limits at the boundary", () => {
  const mib = 1024 * 1024;
  const file = { name: "file.pdf", uri: "file:///cache/file.pdf", mimeType: "application/pdf", size: 50 * mib };
  expect(MAX_SOURCE_FILE_SIZE_BYTES).toBe(50 * mib);
  expect(sourceUploadLimit()).toBe(50 * mib);
  expect(sourceUploadLimit(100)).toBe(50 * mib);
  expect(sourceFileError(file)).toBe("");
  expect(sourceFileError({ ...file, size: 50 * mib + 1 })).toBeTruthy();
  expect(sourceFileError({ ...file, size: 10 * mib }, sourceUploadLimit(10))).toBe("");
  expect(sourceFileError({ ...file, size: 10 * mib + 1 }, sourceUploadLimit(10))).toBeTruthy();
});

test("a synchronous lock rejects duplicate taps and releases on interruption", async () => {
  const pending = new Set<string>();
  const release = claim(pending, "1/source/2");
  expect(claim(pending, "1/source/2")).toBeUndefined();
  try { await Promise.reject(new Error("offline")); } catch { release?.(); }
  expect(claim(pending, "1/source/2")).toBeDefined();
});
