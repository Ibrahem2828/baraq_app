import React, { useEffect, useRef, useState } from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { replaceTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import {
  useAbandonQuizAttemptMutation,
  useQuizAttemptDetailQuery,
  useSubmitQuizAnswerMutation,
  useSubmitQuizMutation,
} from "../api/quizzesQueries";
import type { QuizQuestion } from "../types";
import { useAttemptCountdown } from "../hooks/useAttemptCountdown";
import { QuestionCard, QuizSolveActions, QuizSolveHeader } from "../components/solve";
import { navigateToTab } from "../../../navigation/navigateToTab";
import {
  AnswerState,
  buildSubmitAnswers,
  emptyAnswerState,
  getUnansweredPositions,
  isAnswered,
  toAnswerPayload,
} from "../utils/attemptAnswers";

type Props = NativeStackScreenProps<AppStackParamList, "QuizSolve">;

export const QuizSolveScreen = ({ navigation, route }: Props) => {
  const { attemptId } = route.params;
  const attemptQuery = useQuizAttemptDetailQuery(attemptId);
  const saveAnswerMutation = useSubmitQuizAnswerMutation();
  const submitQuizMutation = useSubmitQuizMutation();
  const abandonAttemptMutation = useAbandonQuizAttemptMutation();
  const [answersByQuestion, setAnswersByQuestion] = useState<Record<number, AnswerState>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  // One submit at a time: a double tap or the timer racing a tap must not send twice.
  const submittingRef = useRef(false);
  const submitQuizRef = useRef<(isAutoSubmit?: boolean) => Promise<void>>(async () => undefined);

  const attempt = attemptQuery.data;
  const questions = attempt?.quiz.questions ?? [];
  const currentQuestion = questions[currentIndex];
  const { rearm, remainingSeconds } = useAttemptCountdown(attempt, () => {
    void submitQuizRef.current(true);
  });

  useEffect(() => {
    if (!attempt || Object.keys(answersByQuestion).length > 0) {
      return;
    }

    const nextAnswers: Record<number, AnswerState> = {};

    attempt.quiz.questions.forEach((question) => {
      const savedAnswer = attempt.answers.find((answer) => answer.question === question.id);

      nextAnswers[question.id] = {
        ...emptyAnswerState(question.id),
        selected_choice: savedAnswer?.selected_choice ?? null,
        text_answer: savedAnswer?.text_answer ?? "",
      };
    });

    setAnswersByQuestion(nextAnswers);
  }, [answersByQuestion, attempt]);

  const updateAnswerState = (questionId: number, partial: Partial<AnswerState>) => {
    setAnswersByQuestion((current) => ({
      ...current,
      [questionId]: {
        ...(current[questionId] ?? emptyAnswerState(questionId)),
        ...partial,
      },
    }));
  };

  const saveQuestionAnswer = async (question: QuizQuestion) => {
    const answerState = answersByQuestion[question.id];

    if (!answerState || !answerState.dirty) {
      return true;
    }

    // Clearing a text answer is not savable (the backend needs a choice or text).
    if (!isAnswered(question, answerState)) {
      return true;
    }

    try {
      await saveAnswerMutation.mutateAsync({
        attemptId,
        payload: toAnswerPayload(question, answerState),
      });

      updateAnswerState(question.id, { dirty: false });
      setFeedbackMessage("تم حفظ الإجابة الحالية.");
      return true;
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر حفظ الإجابة الحالية.";
      setFeedbackMessage(message);
      return false;
    }
  };

  const moveToQuestion = async (nextIndex: number) => {
    if (!currentQuestion) {
      return;
    }

    const saved = await saveQuestionAnswer(currentQuestion);
    if (!saved) {
      return;
    }

    setCurrentIndex(nextIndex);
  };

  const handleChoiceSelect = async (choiceId: number) => {
    if (!currentQuestion) {
      return;
    }

    updateAnswerState(currentQuestion.id, {
      selected_choice: choiceId,
      dirty: true,
    });

    await saveAnswerMutation
      .mutateAsync({
        attemptId,
        payload: {
          question: currentQuestion.id,
          selected_choice: choiceId,
        },
      })
      .then(() => {
        updateAnswerState(currentQuestion.id, { dirty: false });
        setFeedbackMessage("تم حفظ الإجابة.");
      })
      .catch((error) => {
        const message =
          error && typeof error === "object" && "message" in error
            ? String(error.message)
            : "تعذر حفظ الإجابة.";
        setFeedbackMessage(message);
      });
  };

  const submitNow = async (isAutoSubmit = false) => {
    if (!attempt || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    try {
      if (currentQuestion) {
        const saved = await saveQuestionAnswer(currentQuestion);
        // When time is up the attempt is submitted even if the last save failed.
        if (!saved && !isAutoSubmit) {
          return;
        }
      }

      await submitQuizMutation.mutateAsync({
        attemptId,
        payload: { answers: buildSubmitAnswers(attempt.quiz.questions, answersByQuestion) },
      });

      replaceTo(navigation, "QuizResult", { attemptId });
    } catch (error) {
      // A repeated or raced submit is refused by the server; if the attempt is
      // in fact submitted, the student's place is the result, not an error.
      const refreshed = await attemptQuery.refetch();
      if (refreshed.data?.status === "submitted") {
        replaceTo(navigation, "QuizResult", { attemptId });
        return;
      }

      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تسليم الاختبار.";
      setFeedbackMessage(message);
      if (isAutoSubmit) {
        rearm();
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const handleSubmitQuiz = () => {
    if (!attempt) {
      return;
    }

    const unanswered = getUnansweredPositions(attempt.quiz.questions, answersByQuestion);

    if (unanswered.length === 0) {
      void submitNow();
      return;
    }

    Alert.alert(
      "أسئلة بلا إجابة",
      `لم تجب عن ${unanswered.length} من ${attempt.quiz.questions.length} (الأسئلة: ${unanswered.join("، ")}). تُحسب بلا إجابة بعد التسليم.`,
      [
        {
          text: "راجع الأسئلة",
          style: "cancel",
          onPress: () => void moveToQuestion(unanswered[0] - 1),
        },
        { text: "سلّم الآن", style: "destructive", onPress: () => void submitNow() },
      ],
    );
  };

  submitQuizRef.current = submitNow;

  const confirmAbandon = () => {
    Alert.alert("إنهاء المحاولة", "سيتم اعتبار هذه المحاولة متروكة. هل تريد المتابعة؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "إنهاء",
        style: "destructive",
        onPress: async () => {
          try {
            await abandonAttemptMutation.mutateAsync(attemptId);
            navigateToTab(navigation, "Quizzes");
          } catch {
            setFeedbackMessage(
              abandonAttemptMutation.error?.message ?? "تعذر إنهاء المحاولة الحالية.",
            );
          }
        },
      },
    ]);
  };

  if (attemptQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل المحاولة..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (attemptQuery.isError || !attempt) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={attemptQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => void attemptQuery.refetch()}
          title="فشل تحميل المحاولة"
        />
      </AppShell>
    );
  }

  if (attempt.status === "submitted") {
    return (
      <AppShell backgroundColor="surface.background">
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppText variant="title" weight="bold">
            هذه المحاولة تم تسليمها بالفعل
          </AppText>
          <AppButton
            fullWidth
            onPress={() => replaceTo(navigation, "QuizResult", { attemptId })}
            title="عرض النتيجة"
          />
        </AppCard>
      </AppShell>
    );
  }

  if (!currentQuestion) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState imageSource={assets.empty.apiError} title="لا توجد أسئلة متاحة" />
      </AppShell>
    );
  }

  const currentAnswer = answersByQuestion[currentQuestion.id] ?? emptyAnswerState(currentQuestion.id);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <QuizSolveHeader
          index={currentIndex}
          remainingSeconds={remainingSeconds}
          title={attempt.quiz.title}
          total={questions.length}
        />

        <QuestionCard
          answer={currentAnswer}
          onChoice={(choiceId) => void handleChoiceSelect(choiceId)}
          onText={(value) =>
            updateAnswerState(currentQuestion.id, { text_answer: value, dirty: true })
          }
          question={currentQuestion}
        />

        {/* Height is reserved so the "saved" line does not push the buttons down. */}
        <View style={{ minHeight: 24 }}>
          {feedbackMessage ? (
            <AppText color="brand.primary" variant="bodySmall">
              {feedbackMessage}
            </AppText>
          ) : null}
        </View>

        <QuizSolveActions
          abandoning={abandonAttemptMutation.isPending}
          index={currentIndex}
          onAbandon={confirmAbandon}
          onNext={() => void moveToQuestion(currentIndex + 1)}
          onPrevious={() => void moveToQuestion(currentIndex - 1)}
          onSubmit={handleSubmitQuiz}
          saving={saveAnswerMutation.isPending}
          submitting={submitQuizMutation.isPending}
          total={questions.length}
        />
      </View>
    </AppShell>
  );
};
