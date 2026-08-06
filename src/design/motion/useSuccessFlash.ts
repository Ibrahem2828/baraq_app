import { useCallback, useRef, useState } from "react";

export const useSuccessFlash = () => {
  const displayedEvents = useRef(new Set<string>());
  const [eventId, setEventId] = useState<string | null>(null);

  const trigger = useCallback((operationId: string) => {
    if (displayedEvents.current.has(operationId)) return;
    displayedEvents.current.add(operationId);
    setEventId(operationId);
  }, []);

  return { eventId, trigger };
};