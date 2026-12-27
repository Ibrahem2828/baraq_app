import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { replaceTo } from "../../../navigation/guardedNavigation";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import {
  QuestionCard,
  QuizSolveActions,
  QuizSolveEmpty,
  QuizSolveError,
  QuizSolveFeedback,
  QuizSolveHeader,
  QuizSolveLoading,
  QuizSolveSubmitted,
} from "../components/solve";
import { useQuizSolve } from "../hooks/useQuizSolve";

type Props = NativeStackScreenProps<AppStackParamList, "QuizSolve">;

/**
 * Composition only: useQuizSolve owns the countdown/auto-submit, answer state machine and
 * submit/abandon flows; the solve/* components render each phase.
 */
export const QuizSolveScreen = ({ navigation, route }: Props) => {
  const { attemptId } = route.params;
  const solve = useQuizSolve({
    attemptId,
    onAbandoned: () => navigateToTab(navigation, "Quizzes"),
    onOpenResult: () => replaceTo(navigation, "QuizResult", { attemptId }),
  });

  if (solve.phase === "loading") {
    return <QuizSolveLoading />;
  }

  if (solve.phase === "error") {
    return <QuizSolveError description={solve.errorMessage} onRetry={solve.retry} />;
  }

  if (solve.phase === "submitted") {
    return <QuizSolveSubmitted onOpenResult={solve.openResult} />;
  }

  if (solve.phase !== "ready" || !solve.currentQuestion || !solve.currentAnswer) {
    return <QuizSolveEmpty />;
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <QuizSolveHeader
          index={solve.currentIndex}
          remainingSeconds={solve.remainingSeconds}
          title={solve.title}
          total={solve.total}
        />

        <QuestionCard
          answer={solve.currentAnswer}
          onChoice={solve.selectChoice}
          onText={solve.changeText}
          question={solve.currentQuestion}
        />

        <QuizSolveFeedback message={solve.feedbackMessage} />

        <QuizSolveActions
          abandoning={solve.abandoning}
          index={solve.currentIndex}
          onAbandon={solve.abandon}
          onNext={solve.goNext}
          onPrevious={solve.goPrevious}
          onSubmit={solve.submit}
          saving={solve.saving}
          submitting={solve.submitting}
          total={solve.total}
        />
      </View>
    </AppShell>
  );
};
