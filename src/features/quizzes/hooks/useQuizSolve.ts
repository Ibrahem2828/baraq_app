import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";

import {
  useAbandonQuizAttemptMutation,
  useQuizAttemptDetailQuery,
  useSubmitQuizAnswerMutation,
  useSubmitQuizMutation,
} from "../api/quizzesQueries";
import type { QuizQuestion } from "../types";
import {
  buildSubmitAnswers,
  emptyAnswerState,
  getUnansweredPositions,
  isAnswered,
  toAnswerPayload,
  type AnswerState,
} from "../utils/attemptAnswers";
import { useAttemptCountdown } from "./useAttemptCountdown";

/**
 * What the screen should render right now:
 * loading → fetching the attempt, error → attempt unavailable, submitted → already handed in,
 * empty → the attempt has no questions, ready → solving `currentQuestion`.
 */
export type QuizSolvePhase = "loading" | "error" | "submitted" | "empty" | "ready";

export type QuizSolveOptions = {
  attemptId: number;
  /** Leave the solve screen for the result (manual submit, auto-submit, or already submitted). */
  onOpenResult: () => void;
  /** Leave the solve screen after the attempt was abandoned. */
  onAbandoned: () => void;
};

const messageOf = (error: unknown, fallback: string) =>
  error && typeof error === "object" && "message" in error ? String(error.message) : fallback;

/**
 * Answer-state machine, save/submit/abandon flows and the auto-submit countdown for QuizSolveScreen.
 * The screen only renders the phase this hook reports and forwards button presses back to it.
 */
export const useQuizSolve = ({ attemptId, onAbandoned, onOpenResult }: QuizSolveOptions) => {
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
  const currentQuestion: QuizQuestion | undefined = questions[currentIndex];
  const { rearm, remainingSeconds } = useAttemptCountdown(attempt, () => {
    void submitQuizRef.current(true);
  });

  // Seed the local answer map once from whatever the server already saved for this attempt.
  // An attempt without questions has nothing to seed; returning early avoids re-setting an empty map.
  useEffect(() => {
    if (!attempt || attempt.quiz.questions.length === 0 || Object.keys(answersByQuestion).length > 0) {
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
      setFeedbackMessage(messageOf(error, "تعذر حفظ الإجابة الحالية."));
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

  const selectChoice = (choiceId: number) => {
    if (!currentQuestion) {
      return;
    }

    const question = currentQuestion;
    updateAnswerState(question.id, {
      selected_choice: choiceId,
      dirty: true,
    });

    void saveAnswerMutation
      .mutateAsync({
        attemptId,
        payload: {
          question: question.id,
          selected_choice: choiceId,
        },
      })
      .then(() => {
        updateAnswerState(question.id, { dirty: false });
        setFeedbackMessage("تم حفظ الإجابة.");
      })
      .catch((error) => {
        setFeedbackMessage(messageOf(error, "تعذر حفظ الإجابة."));
      });
  };

  const changeText = (value: string) => {
    if (!currentQuestion) {
      return;
    }

    updateAnswerState(currentQuestion.id, { text_answer: value, dirty: true });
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

      onOpenResult();
    } catch (error) {
      // A repeated or raced submit is refused by the server; if the attempt is
      // in fact submitted, the student's place is the result, not an error.
      const refreshed = await attemptQuery.refetch();
      if (refreshed.data?.status === "submitted") {
        onOpenResult();
        return;
      }

      setFeedbackMessage(messageOf(error, "تعذر تسليم الاختبار."));
      if (isAutoSubmit) {
        rearm();
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const submit = () => {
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

  const abandon = () => {
    Alert.alert("إنهاء المحاولة", "سيتم اعتبار هذه المحاولة متروكة. هل تريد المتابعة؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "إنهاء",
        style: "destructive",
        onPress: async () => {
          try {
            await abandonAttemptMutation.mutateAsync(attemptId);
            onAbandoned();
          } catch {
            setFeedbackMessage(
              abandonAttemptMutation.error?.message ?? "تعذر إنهاء المحاولة الحالية.",
            );
          }
        },
      },
    ]);
  };

  let phase: QuizSolvePhase;
  if (attemptQuery.isLoading) {
    phase = "loading";
  } else if (attemptQuery.isError || !attempt) {
    phase = "error";
  } else if (attempt.status === "submitted") {
    phase = "submitted";
  } else if (!currentQuestion) {
    phase = "empty";
  } else {
    phase = "ready";
  }

  return {
    phase,
    errorMessage: attemptQuery.error?.message,
    retry: () => void attemptQuery.refetch(),
    openResult: onOpenResult,
    title: attempt?.quiz.title ?? "",
    total: questions.length,
    currentIndex,
    currentQuestion,
    currentAnswer: currentQuestion
      ? (answersByQuestion[currentQuestion.id] ?? emptyAnswerState(currentQuestion.id))
      : undefined,
    remainingSeconds,
    feedbackMessage,
    saving: saveAnswerMutation.isPending,
    submitting: submitQuizMutation.isPending,
    abandoning: abandonAttemptMutation.isPending,
    selectChoice,
    changeText,
    goNext: () => void moveToQuestion(currentIndex + 1),
    goPrevious: () => void moveToQuestion(currentIndex - 1),
    submit,
    abandon,
  };
};
