import type { AIJobListItem } from "../aiJobs/types";

export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function plain(value: unknown, cap = 1000) {
  if (typeof value !== "string") return "";
  const safe = value.slice(0, cap).replace(/[\u202a-\u202e\u2066-\u2069\ufeff]/g, "")
    .replace(/\p{Cc}/gu, c => c === "\n" || c === "\t" ? c : " ").trim();
  return safe && value.length > cap ? safe + "…" : safe;
}

export function positive(value: unknown) {
  if (typeof value === "string" && /^[1-9][0-9]{0,15}$/.test(value)) value = Number(value);
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

export function uuid(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);
}

export function tokenLabel(input: unknown, output: unknown) {
  const valid = (n: unknown) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
  return valid(input) && valid(output) ? "رموز الإدخال " + input + " · الإخراج " + output : "";
}

export function linkedResult(job: unknown, id: number) {
  const item = record(job);
  return item.character === "kholasa" && item.status === "completed" && item.result_type === "summary"
    && positive(item.result_id) === id && uuid(item.public_id);
}

export function history(rows: unknown, assistant: string, kind?: string, id?: number) {
  const seen = new Set<string>();
  const items: AIJobListItem[] = [];
  if (!Array.isArray(rows) || !["kholasa", "khota"].includes(assistant)) return items;
  for (const row of rows.slice(0, 100)) {
    const item = record(row);
    if (item.character !== assistant || !uuid(item.public_id) || seen.has(item.public_id)) continue;
    if (kind && (!id || positive(item[kind]) !== id)) continue;
    if (typeof item.created_at !== "string" || !Number.isFinite(Date.parse(item.created_at))) continue;
    if (typeof item.status !== "string" || !["created","queued","submitted","processing","validating","output_ready","materializing","completed","failed","canceled"].includes(item.status)) continue;
    seen.add(item.public_id);
    items.push(row as AIJobListItem);
  }
  return items;
}

export function minutes(value: string) {
  const text = value.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
  return /^\d{2,3}$/.test(text) && Number(text) >= 20 && Number(text) <= 720 ? Number(text) : undefined;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value.slice(0, 100) : [];
}

export function studyContent(summary: unknown, result: unknown, members: unknown = []) {
  const s = record(summary);
  const source = positive(s.source);
  const collection = positive(s.collection);
  const allowed = new Set(collection ? list(members).map(member => positive(record(member).id)).filter(Boolean) : []);
  const body = plain(s.detailed_summary, 40000) || plain(s.short_summary, 40000);
  const points = list(s.key_points).flatMap(value => {
    const item = record(value);
    const text = plain(value, 1600) || plain(item.text ?? item.point ?? item.content, 1600);
    const declared = item.source_id ?? record(item.source_reference).source_id;
    const reference = positive(declared);
    const page = positive(item.page ?? record(item.source_reference).page);
    // Never use a URL or an unverified source id from generated content.
    const linked = source && (reference === source || (declared == null && !collection)) ? source :
      reference && allowed.has(reference) ? reference : undefined;
    return text ? [{ text, linked, page: linked ? page : undefined }] : [];
  });
  const terms = list(s.important_terms).flatMap(value => {
    const item = record(value);
    const ar = plain(item.term_ar ?? item.arabic ?? item.ar, 160);
    const en = plain(item.term_en ?? item.english ?? item.en, 160);
    const label = plain(value, 400) || [ar || plain(item.term, 160), en].filter(Boolean).join(" · ");
    const detail = plain(item.definition ?? item.explanation ?? item.meaning, 800);
    return label ? [{ label, detail }] : [];
  });
  const references = list(s.source_references).flatMap(value => {
    const ref = record(value);
    const page = positive(ref.page ?? ref.page_number);
    const label = plain(value, 250) || plain(ref.title ?? ref.source_title ?? ref.label, 250);
    const id = positive(ref.source_id);
    const linked = id && (source === id || allowed.has(id)) ? id : undefined;
    return label || page || linked ? [{ label, page, linked }] : [];
  });
  const cards: { front: string; back: string }[] = [];
  const questions: string[] = [];
  const seen = new Set<string>();
  for (const raw of [...list(record(result).flashcards), ...list(s.flashcards), ...list(s.review_questions)]) {
    const item = record(raw);
    const front = plain(raw, 1000) || plain(item.front ?? item.question ?? item.prompt, 1000);
    const back = plain(item.back ?? item.answer ?? item.correct_answer, 3000);
    if (!front || seen.has(front)) continue;
    if (!back) { if (questions.length < 50) questions.push(front); continue; }
    if (cards.length >= 100) continue;
    cards.push({ front, back });
    seen.add(front);
  }
  const score = typeof s.quality_score === "number" ? s.quality_score :
    typeof s.quality_score === "string" && /^\d{1,3}(\.\d{1,2})?$/.test(s.quality_score) ? Number(s.quality_score) : NaN;
  return { title: plain(s.title, 255) || "خلاصة", body, points, terms, cards, references, source, collection,
    questions: questions.filter(q => !seen.has(q)), score: score >= 0 && score <= 100 ? score : null };
}

export function nextCard(index: number, count: number, direction: number) {
  return count ? (index + direction + count) % count : 0;
}

export function claim(pending: Set<string>, key: string) {
  if (pending.has(key)) return;
  pending.add(key);
  return () => { pending.delete(key); };
}
