import { act, renderHook } from "@testing-library/react-native";
import { useAttemptCountdown } from "../useAttemptCountdown";

beforeEach(() => jest.useFakeTimers().setSystemTime(new Date("2026-12-21T10:00:00Z")));
afterEach(() => jest.useRealTimers());

const attempt = (minutes: number | null, startedAt = "2026-12-21T10:00:00Z") => ({
  started_at: startedAt,
  quiz: { time_limit_minutes: minutes },
});

it("counts down and fires onExpire exactly once at zero", () => {
  const onExpire = jest.fn();
  const target = attempt(1);
  const { result } = renderHook(() => useAttemptCountdown(target, onExpire));
  expect(result.current.remainingSeconds).toBe(60);
  act(() => { jest.advanceTimersByTime(60_000); });
  expect(result.current.remainingSeconds).toBe(0);
  act(() => { jest.advanceTimersByTime(5_000); });
  expect(onExpire).toHaveBeenCalledTimes(1);
});

it("does nothing for an untimed attempt", () => {
  const onExpire = jest.fn();
  const target = attempt(null);
  const { result } = renderHook(() => useAttemptCountdown(target, onExpire));
  expect(result.current.remainingSeconds).toBeNull();
  expect(onExpire).not.toHaveBeenCalled();
});
