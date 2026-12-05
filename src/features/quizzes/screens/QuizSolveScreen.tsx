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
import type { QuizQuestion, QuestionType, SubmitAnswerRequest } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "QuizSolve">;

type AnswerState = {
  question: number;
  selected_choice: number | null;
  text_answer: string;
  dirty: boolean;
};

const getQuestionAnswerPayload = (
  question: QuizQuestion,
  answerState: AnswerState,
): SubmitAnswerRequest => {
  if (question.question_type === "short_answer") {
    return {
      question: question.id,
      text_answer: answerState.text_answer,
    };
  }

  return {
    question: question.id,
    selected_choice: answerState.selected_choice,
  };
};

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
        question: question.id,
        selected_choice: savedAnswer?.selected_choice ?? null,
        text_answer: savedAnswer?.text_answer ?? "",
        dirty: false,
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
        ...(current[questionId] ?? {
          question: questionId,
          selected_choice: null,
          text_answer: "",
          dirty: false,
        }),
        ...partial,
      },
    }));
  };

  const saveQuestionAnswer = async (question: QuizQuestion) => {
    const answerState = answersByQuestion[question.id];

    if (!answerState || !answerState.dirty) {
      return true;
    }

    try {
      await saveAnswerMutation.mutateAsync({
        attemptId,
        payload: getQuestionAnswerPayload(question, answerState),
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

  const handleSubmitQuiz = async (isAutoSubmit = false) => {
    if (!attempt) {
      return;
    }

    if (currentQuestion) {
      const saved = await saveQuestionAnswer(currentQuestion);
      if (!saved) {
        return;
      }
    }

    const answers = attempt.quiz.questions.map((question) => {
      const answerState = answersByQuestion[question.id] ?? {
        question: question.id,
        selected_choice: null,
        text_answer: "",
        dirty: false,
      };

      return getQuestionAnswerPayload(question, answerState);
    });

    try {
      await submitQuizMutation.mutateAsync({
        attemptId,
        payload: { answers },
      });

      navigation.replace("QuizResult", { attemptId });
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تسليم الاختبار.";
      setFeedbackMessage(message);
      if (isAutoSubmit) {
        autoSubmittedRef.current = false;
      }
    }
  };

  submitQuizRef.current = handleSubmitQuiz;

  const confirmAbandon = () => {
    Alert.alert("إنهاء المحاولة", "سيتم اعتبار هذه المحاولة متروكة. هل تريد المتابعة؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "إنهاء",
        style: "destructive",
        onPress: async () => {
          try {
            await abandonAttemptMutation.mutateAsync(attemptId);
            navigation.navigate("QuizList");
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
      <AppShell backgroundColor="surface.background" showCharacterBar={false}>
        <AppLoading label="جاري تحميل المحاولة..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (attemptQuery.isError || !attempt) {
    return (
      <AppShell backgroundColor="surface.background" showCharacterBar={false}>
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
      <AppShell backgroundColor="surface.background" showCharacterBar={false}>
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
      <AppShell backgroundColor="surface.background" showCharacterBar={false}>
        <AppErrorState imageSource={assets.empty.apiError} title="لا توجد أسئلة متاحة" />
      </AppShell>
    );
  }

  const currentAnswer = answersByQuestion[currentQuestion.id] ?? {
    question: currentQuestion.id,
    selected_choice: null,
    text_answer: "",
    dirty: false,
  };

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
    <AppShell backgroundColor="surface.background" scroll showCharacterBar={false}>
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

        {feedbackMessage ? (
          <AppText color="brand.primary" variant="bodySmall">
            {feedbackMessage}
          </AppText>
        ) : null}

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
              onPress={() => void handleSubmitQuiz()}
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
