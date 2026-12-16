import type { TaskSummary } from "../../types";
import { describeToday } from "../todaySummary";

const summary = (total: number, completed: number, minutes = 45): TaskSummary =>
  ({
    total_tasks: total,
    completed_tasks: completed,
    pending_tasks: total - completed,
    total_estimated_minutes: minutes,
  }) as TaskSummary;

describe("describeToday", () => {
  it("falls back to an invitation while the data is not there", () => {
    expect(describeToday(undefined)).toBe("افتح مهام اليوم");
  });

  it("says when nothing is scheduled", () => {
    expect(describeToday(summary(0, 0, 0))).toBe("لا توجد مهام مجدولة اليوم");
  });

  it("says when everything is done", () => {
    expect(describeToday(summary(2, 2))).toContain("أنجزت كل مهام اليوم");
  });

  it("reports progress and planned time otherwise", () => {
    const text = describeToday(summary(2, 1));
    expect(text).toContain("1 من 2 مهام مكتملة");
    expect(text).toContain("·");
  });
});
