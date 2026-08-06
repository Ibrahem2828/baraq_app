import { useCallback, useEffect, useState } from "react";

import { experienceKeys, readExperienceFlag, writeExperienceFlag } from "../../services/storage/experienceStorage";
import { useReducedMotion } from "./useReducedMotion";

type FirstTimePulseState = {
  isVisible: boolean;
  dismiss: () => void;
};

export const useFirstTimePulse = (featureId: string, enabled = true): FirstTimePulseState => {
  const reducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;
    const key = experienceKeys.firstTimePulse(featureId);

    const load = async () => {
      if (!enabled || reducedMotion || (await readExperienceFlag("first_time", key))) return;
      await writeExperienceFlag("first_time", key);
      if (active) setIsVisible(true);
    };

    void load();
    return () => {
      active = false;
    };
  }, [enabled, featureId, reducedMotion]);

  const dismiss = useCallback(() => setIsVisible(false), []);

  return { isVisible, dismiss };
};