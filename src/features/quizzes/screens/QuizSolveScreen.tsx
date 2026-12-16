import React, { useEffect, useRef, useState } from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppProgressBar,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { BaraqSelectableCard } from "../../../design";
import { spacing } from "../../../theme";
import {
  useAbandonQuizAttemptMutation,
  useQuizAttemptDetailQuery,
  useSubmitQuizAnswerMutation,
  useSubmitQuizMutation,
} from "../api/quizzesQueries";
import type { QuizQuestion, QuestionType } from "../types";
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
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);
  // One submit at a time: a double tap or the timer racing a tap must not send twice.
  const submittingRef = useRef(false);
  const submitQuizRef = useRef<(isAutoSubmit?: boolean) => Promise<void>>(async () => undefined);

  const attempt = attemptQuery.data;
  const questions = attempt?.quiz.questions ?? [];
  const currentQuestion = questions[currentIndex];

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

  useEffect(() => {
    if (!attempt?.quiz.time_limit_minutes || autoSubmittedRef.current) {
      return;
    }

    const endAt = new Date(attempt.started_at).getTime() + attempt.quiz.time_limit_minutes * 60_000;

    const tick = () => {
      const seconds = Math.max(0, Math.floor((endAt - Date.now()) / 1000));
      setRemainingSeconds(seconds);

      if (seconds === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void submitQuizRef.current(true);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [attempt]);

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

      navigation.replace("QuizResult", { attemptId });
    } catch (error) {
      // A repeated or raced submit is refused by the server; if the attempt is
      // in fact submitted, the student's place is the result, not an error.
      const refreshed = await attemptQuery.refetch();
      if (refreshed.data?.status === "submitted") {
        navigation.replace("QuizResult", { attemptId });
        return;
      }

      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تسليم الاختبار.";
      setFeedbackMessage(message);
      if (isAutoSubmit) {
        autoSubmittedRef.current = false;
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
            onPress={() => navigation.replace("QuizResult", { attemptId })}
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

  const renderChoiceQuestion = (questionType: QuestionType) => (
    <View style={{ gap: spacing.md }}>
      {currentQuestion.choices.map((choice) => {
        const isSelected = currentAnswer.selected_choice === choice.id;

        return (
          <BaraqSelectableCard
            accessibilityLabel={`الخيار: ${choice.text}`}
            key={choice.id}
            onPress={() => void handleChoiceSelect(choice.id)}
            selected={isSelected}
          >
            <AppText
              color={isSelected ? "brand.primary" : "text.primary"}
              variant="body"
              weight={isSelected ? "semiBold" : "regular"}
            >
              {choice.text}
            </AppText>
          </BaraqSelectableCard>
        );
      })}
      {questionType === "true_false" && currentQuestion.choices.length === 0 ? (
        <AppText color="text.muted" variant="caption">
          لا توجد خيارات جاهزة لهذا السؤال.
        </AppText>
      ) : null}
    </View>
  );

  const progress = questions.length > 0 ? (currentIndex + 1) / questions.length : 0;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            {attempt.quiz.title}
          </AppText>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="text.secondary" name="list-outline" size={14} />
            <AppText color="text.secondary" variant="body">
              السؤال {currentIndex + 1} من {questions.length}
            </AppText>
          </View>
          <AppProgressBar progress={progress} tone="blue" />
          {remainingSeconds !== null ? (
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="brand.red" name="time-outline" size={14} />
              <AppText color="brand.red" variant="bodySmall" weight="semiBold">
                الوقت المتبقي: {Math.floor(remainingSeconds / 60)}:
                {String(remainingSeconds % 60).padStart(2, "0")}
              </AppText>
            </View>
          ) : null}
        </View>

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="brand.blue" name="help-circle-outline" size={16} />
              <AppText color="brand.blue" variant="label" weight="bold">
                فاحص
              </AppText>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="title" weight="bold">
                {currentQuestion.text}
              </AppText>
            </View>
          </View>

          {currentQuestion.question_type === "short_answer" ? (
            <AppTextInput
              multiline
              onChangeText={(value) =>
                updateAnswerState(currentQuestion.id, {
                  text_answer: value,
                  dirty: true,
                })
              }
              placeholder="اكتب إجابتك هنا"
              value={currentAnswer.text_answer}
            />
          ) : (
            renderChoiceQuestion(currentQuestion.question_type)
          )}
        </AppCard>

        {/* Height is reserved so the "saved" line does not push the buttons down. */}
        <View style={{ minHeight: 24 }}>
          {feedbackMessage ? (
            <AppText color="brand.primary" variant="bodySmall">
              {feedbackMessage}
            </AppText>
          ) : null}
        </View>

        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
          <AppButton
            disabled={currentIndex === 0}
            leftIcon={<AppIcon color="text.secondary" name="chevron-forward" size={16} />}
            onPress={() => void moveToQuestion(currentIndex - 1)}
            size="sm"
            title="السابق"
            variant="secondary"
          />
          {currentIndex < questions.length - 1 ? (
            <AppButton
              loading={saveAnswerMutation.isPending}
              onPress={() => void moveToQuestion(currentIndex + 1)}
              rightIcon={<AppIcon color="text.inverse" name="chevron-back" size={16} />}
              size="sm"
              title="التالي"
            />
          ) : (
            <AppButton
              loading={submitQuizMutation.isPending}
              onPress={handleSubmitQuiz}
              rightIcon={<AppIcon color="text.inverse" name="checkmark-circle-outline" size={16} />}
              size="sm"
              title="تسليم"
            />
          )}
          <AppButton
            loading={abandonAttemptMutation.isPending}
            onPress={confirmAbandon}
            size="sm"
            title="ترك المحاولة"
            variant="ghost"
          />
        </View>
      </View>
    </AppShell>
  );
};
