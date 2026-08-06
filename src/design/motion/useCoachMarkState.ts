import { useCallback, useEffect, useState } from "react";

import { experienceKeys, readExperienceFlag, writeExperienceFlag } from "../../services/storage/experienceStorage";

type CoachMarkState = {
  isReady: boolean;
  isVisible: boolean;
  dismiss: () => void;
};

export const useCoachMarkState = (tourId: string, enabled = true): CoachMarkState => {
  const [isReady, setIsReady] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;
    const key = experienceKeys.coachTour(tourId);
    void readExperienceFlag("coach", key).then((seen) => {
      if (!active) return;
      setIsReady(true);
      setIsVisible(enabled && !seen);
    });
    return () => {
      active = false;
    };
  }, [enabled, tourId]);

  const dismiss = useCallback(() => {
    const key = experienceKeys.coachTour(tourId);
    setIsVisible(false);
    void writeExperienceFlag("coach", key);
  }, [tourId]);

  return { dismiss, isReady, isVisible };
};