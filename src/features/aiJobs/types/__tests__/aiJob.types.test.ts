import { isActiveAIJobStatus, isTerminalAIJobStatus } from "../aiJob.types";

describe("AI job status contract", () => {
  it.each(["completed", "failed", "canceled"] as const)("treats %s as terminal", (status) => {
    expect(isTerminalAIJobStatus(status)).toBe(true);
    expect(isActiveAIJobStatus(status)).toBe(false);
  });

  it.each(["created", "queued", "submitted", "processing", "validating"] as const)("keeps %s active", (status) => {
    expect(isActiveAIJobStatus(status)).toBe(true);
  });
});