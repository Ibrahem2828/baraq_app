import React, { useMemo } from "react";

import { useExamsQuery } from "../api/examsQueries";
import { nextExam } from "../utils/examCountdown";
import { ExamCountdownCard } from "./ExamCountdownCard";

/** Compact "next exam" card for Home; renders nothing while loading, on error, or without an upcoming exam. */
export const NextExamCard = ({ onPress }: { onPress: () => void }) => {
  const query = useExamsQuery();
  const exam = useMemo(() => nextExam(query.data?.results ?? []), [query.data]);
  if (!exam) return null;
  return <ExamCountdownCard eyebrow="امتحانك القادم" exam={exam} onPress={onPress} />;
};
