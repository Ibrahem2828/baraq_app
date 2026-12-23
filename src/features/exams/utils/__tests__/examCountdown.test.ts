import {
  daysRemainingLabel,
  daysUntilExam,
  examPhase,
  localDayNumber,
  nextExam,
  parseDayNumber,
  sortExams,
} from "../examCountdown";

const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min);

test("rejects strings that are not real calendar dates", () => {
  expect(parseDayNumber("2026-02-30")).toBeNull();
  expect(parseDayNumber("2026-13-01")).toBeNull();
  expect(parseDayNumber("26-1-1")).toBeNull();
  expect(parseDayNumber("")).toBeNull();
  expect(daysUntilExam("not-a-date", at(2026, 1, 1))).toBeNull();
});

test("counts calendar days regardless of the time of day", () => {
  expect(daysUntilExam("2026-06-10", at(2026, 6, 10, 0, 0))).toBe(0);
  expect(daysUntilExam("2026-06-10", at(2026, 6, 10, 23, 59))).toBe(0);
  expect(daysUntilExam("2026-06-11", at(2026, 6, 10, 23, 59))).toBe(1);
  expect(daysUntilExam("2026-06-11", at(2026, 6, 10, 0, 1))).toBe(1);
  expect(daysUntilExam("2026-07-10", at(2026, 6, 10))).toBe(30);
});

test("is negative once the exam day has passed", () => {
  expect(daysUntilExam("2026-06-09", at(2026, 6, 10, 0, 5))).toBe(-1);
  expect(daysUntilExam("2025-06-10", at(2026, 6, 10))).toBe(-365);
});

test("crosses month, year and leap-day boundaries", () => {
  expect(daysUntilExam("2027-01-01", at(2026, 12, 31, 22))).toBe(1);
  expect(daysUntilExam("2028-03-01", at(2028, 2, 28))).toBe(2);
  expect(daysUntilExam("2027-03-01", at(2027, 2, 28))).toBe(1);
});

test("is not affected by daylight-saving changes", () => {
  // Spring-forward and fall-back weekends in the US/EU: the span has a 23h or 25h day.
  expect(daysUntilExam("2026-03-30", at(2026, 3, 28, 23))).toBe(2);
  expect(daysUntilExam("2026-03-09", at(2026, 3, 7, 23))).toBe(2);
  expect(daysUntilExam("2026-11-02", at(2026, 10, 31, 23, 30))).toBe(2);
  expect(daysUntilExam("2026-11-02", at(2026, 11, 1, 0, 30))).toBe(1);
  expect(daysUntilExam("2026-11-08", at(2026, 11, 1, 0, 0))).toBe(7);
  expect(localDayNumber(at(2026, 3, 29, 0, 0)) - localDayNumber(at(2026, 3, 28, 23, 59))).toBe(1);
});

test("maps days remaining to the five phases at their boundaries", () => {
  expect(examPhase(30)).toBe("build");
  expect(examPhase(15)).toBe("build");
  expect(examPhase(14)).toBe("consolidate");
  expect(examPhase(4)).toBe("consolidate");
  expect(examPhase(3)).toBe("final");
  expect(examPhase(1)).toBe("final");
  expect(examPhase(0)).toBe("today");
  expect(examPhase(-1)).toBe("finished");
});

test("labels remaining days in Arabic", () => {
  expect(daysRemainingLabel(0)).toBe("اليوم");
  expect(daysRemainingLabel(1)).toBe("غدًا");
  expect(daysRemainingLabel(2)).toBe("بعد يومين");
  expect(daysRemainingLabel(7)).toBe("بعد 7 أيام");
  expect(daysRemainingLabel(20)).toBe("بعد 20 يومًا");
  expect(daysRemainingLabel(-3)).toBe("انتهى");
});

test("sorts upcoming exams first, soonest first, and finds the next one", () => {
  const now = at(2026, 6, 10);
  const exams = [
    { id: 1, exam_date: "2026-06-01" },
    { id: 2, exam_date: "2026-06-30" },
    { id: 3, exam_date: "2026-06-10" },
    { id: 4, exam_date: "2026-05-01" },
    { id: 5, exam_date: "bad" },
  ];
  expect(sortExams(exams, now).map((e) => e.id)).toEqual([3, 2, 1, 4]);
  expect(nextExam(exams, now)).toMatchObject({ id: 3, daysRemaining: 0, phase: "today" });
  expect(nextExam([{ id: 9, exam_date: "2026-01-01" }], now)).toBeUndefined();
});
