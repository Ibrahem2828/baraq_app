import { useEffect, useRef, useState } from "react";

type TimedAttempt = { started_at: string; quiz: { time_limit_minutes: number | null } };

/**
 * Counts down to the attempt's deadline and calls `onExpire` once when it hits
 * zero. `rearm` lets the caller allow another auto-submit after a failed one.
 */
export const useAttemptCountdown = (
  attempt: TimedAttempt | undefined,
  onExpire: () => void,
) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const firedRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!attempt?.quiz.time_limit_minutes || firedRef.current) {
      return;
    }

    const endAt = new Date(attempt.started_at).getTime() + attempt.quiz.time_limit_minutes * 60_000;

    const tick = () => {
      const seconds = Math.max(0, Math.floor((endAt - Date.now()) / 1000));
      setRemainingSeconds(seconds);

      if (seconds === 0 && !firedRef.current) {
        firedRef.current = true;
        onExpireRef.current();
      }
    };

    tick();
    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [attempt]);

  return {
    remainingSeconds,
    rearm: () => {
      firedRef.current = false;
    },
  };
};
