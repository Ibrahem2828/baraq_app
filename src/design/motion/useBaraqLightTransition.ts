import { useCallback, useState } from "react";

export const useBaraqLightTransition = () => {
  const [transitionId, setTransitionId] = useState(0);
  const trigger = useCallback(() => setTransitionId((value) => value + 1), []);

  return { transitionId, trigger };
};