import {
  boxLabel,
  boxProgressPercent,
  countDueToday,
  daysUntilReview,
  flashcardSides,
  intervalAfter,
  isDueToday,
  MAX_BOX,
  nextBox,
  nextReviewLabel,
  queueItemKey,
  REVIEW_INTERVALS_DAYS,
} from "../reviewSchedule";

// Local-time constructors: the util works on the device calendar day.
const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min);
const iso = (date: Date) => date.toISOString();

describe("ladder", () => {
  it("matches the backend ladder", () => {
    expect(REVIEW_INTERVALS_DAYS).toEqual([1, 2, 4, 7, 14, 30, 60]);
    expect(MAX_BOX).toBe(6);
  });

  it("moves boxes like scheduling.next_box", () => {
    expect(nextBox(3, "again")).toBe(0);
    expect(nextBox(0, "hard")).toBe(0);
    expect(nextBox(3, "hard")).toBe(2);
    expect(nextBox(3, "good")).toBe(4);
    expect(nextBox(5, "easy")).toBe(6);
    expect(nextBox(6, "good")).toBe(6);
    expect(intervalAfter(3, "easy")).toBe(30);
  });
});

describe("due today by local calendar day", () => {
  const now = at(2026, 12, 24, 9, 0);

  it("counts later today and earlier today as due", () => {
    expect(isDueToday(iso(at(2026, 12, 24, 23, 59)), now)).toBe(true);
    expect(isDueToday(iso(at(2026, 12, 24, 0, 0)), now)).toBe(true);
  });

  it("is not due at the first minute of tomorrow", () => {
    expect(isDueToday(iso(at(2026, 12, 25, 0, 0)), now)).toBe(false);
  });

  it("is due when overdue by days", () => {
    expect(isDueToday(iso(at(2026, 12, 1)), now)).toBe(true);
    expect(daysUntilReview(iso(at(2026, 12, 21)), now)).toBe(-3);
  });

  it("works across a month and year boundary", () => {
    const newYearsEve = at(2026, 12, 31, 23, 30);
    expect(daysUntilReview(iso(at(2027, 1, 1, 0, 5)), newYearsEve)).toBe(1);
    expect(isDueToday(iso(at(2027, 1, 1, 0, 5)), newYearsEve)).toBe(false);
  });

  it("treats an unparseable date as not due", () => {
    expect(isDueToday("nope", now)).toBe(false);
    expect(daysUntilReview("nope", now)).toBeNull();
  });

  it("counts only active entries that are due", () => {
    const entries = [
      { status: "active" as const, next_review_at: iso(at(2026, 12, 23)) },
      { status: "active" as const, next_review_at: iso(at(2026, 12, 24, 20)) },
      { status: "active" as const, next_review_at: iso(at(2026, 12, 25)) },
      { status: "mastered" as const, next_review_at: iso(at(2026, 12, 1)) },
    ];
    expect(countDueToday(entries, now)).toBe(2);
    expect(countDueToday([], now)).toBe(0);
  });
});

describe("box progress", () => {
  it("scales boxes to 0..100 and clamps", () => {
    expect(boxProgressPercent(0)).toBe(0);
    expect(boxProgressPercent(3)).toBe(50);
    expect(boxProgressPercent(6)).toBe(100);
    expect(boxProgressPercent(99)).toBe(100);
    expect(boxProgressPercent(-2)).toBe(0);
    expect(boxProgressPercent(2, "mastered")).toBe(100);
  });

  it("labels the stage", () => {
    expect(boxLabel(0)).toBe("المرحلة 1 من 7");
    expect(boxLabel(6)).toBe("المرحلة 7 من 7");
    expect(boxLabel(3, "mastered")).toBe("متقنة");
  });
});

describe("next review label", () => {
  const now = at(2026, 12, 24, 9, 0);
  const label = (date: Date, status: "active" | "mastered" = "active") => nextReviewLabel(iso(date), status, now);

  it("describes overdue, today, tomorrow and future days", () => {
    expect(label(at(2026, 12, 23))).toBe("متأخرة يوم");
    expect(label(at(2026, 12, 22))).toBe("متأخرة يومين");
    expect(label(at(2026, 12, 19))).toBe("متأخرة 5 أيام");
    expect(label(at(2026, 12, 24, 23))).toBe("مستحقة اليوم");
    expect(label(at(2026, 12, 25, 0, 1))).toBe("غدًا");
    expect(label(at(2026, 12, 26))).toBe("بعد يومين");
    expect(label(at(2026, 12, 29))).toBe("بعد 5 أيام");
    expect(label(at(2027, 1, 30))).toBe("بعد 37 يومًا");
  });

  it("says mastered for mastered entries", () => {
    expect(label(at(2027, 3, 1), "mastered")).toBe("أتقنتها");
  });
});

describe("queue helpers", () => {
  it("builds stable keys", () => {
    expect(queueItemKey({ kind: "mistake", flashcard: null, mistake: { id: 4 } as never })).toBe("m4");
    expect(
      queueItemKey({
        kind: "flashcard",
        mistake: null,
        flashcard: { summary: 9, flashcard_index: 2, summary_title: "", card: {}, next_review_at: null },
      }),
    ).toBe("f9#2");
  });

  it("reads both flashcard shapes", () => {
    expect(flashcardSides({ front: "س", back: "ج" })).toEqual({ front: "س", back: "ج" });
    expect(flashcardSides({ question: "q", answer: "a" })).toEqual({ front: "q", back: "a" });
    expect(flashcardSides({})).toEqual({ front: "", back: "" });
  });
});
