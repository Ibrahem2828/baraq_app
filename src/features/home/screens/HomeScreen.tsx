import React, { useState } from "react";
import { Image, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { BaraqSectionHeader } from "../../../design/components";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import type { AIJobTaskType } from "../../aiJobs/types";
import { useQuizAttemptsQuery, useQuizzesQuery } from "../../quizzes/api/quizzesQueries";
import { useRecommendationsQuery } from "../../recommendations/api/recommendationsQueries";
import {
  useCompleteStudyTaskMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
  useStudyPlansQuery,
  useTodayPlanQuery,
} from "../../studyPlans/api/studyPlansQueries";
import { StudyTaskActionButtons, StudyTaskListItem } from "../../studyPlans/components";
import type { TodayTask } from "../../studyPlans/types";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useLatestActiveAIJob } from "../hooks/useLatestActiveAIJob";
import { firstNameOf, greetingFor, resolveHomeMode } from "../utils/homeState";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

type TaskActionType = "complete" | "skip" | "reopen";
type PendingAction = { taskId: number; action: TaskActionType } | null;
type FeedbackState = { type: "success" | "error"; message: string } | null;

const TODAY_TASK_LIMIT = 3;

const aiJobLabels: Partial<Record<AIJobTaskType, string>> = {
  fahes_generate_quiz: "جارٍ إنشاء اختبارك",
  khota_generate_plan: "جارٍ إنشاء خطتك الدراسية",
  rasheed_recommendations: "جارٍ تحضير نصائح رشيد",
  kholasa_generate_summary: "جارٍ إعداد ملخّصك",
  kholasa_summary: "جارٍ إعداد ملخّصك",
};

const kholasaAvailable = isCharacterAvailable("kholasa");
const khotaAvailable = isCharacterAvailable("khota");
const fahesAvailable = isCharacterAvailable("fahes");
const rasheedAvailable = isCharacterAvailable("rasheed");

const decorative = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
} as const;

const SectionCard = ({ children }: { children: React.ReactNode }) => (
  <AppCard style={{ gap: spacing.md }} variant="elevated">
    {children}
  </AppCard>
);

const Step = ({ icon, text }: { icon: React.ComponentProps<typeof AppIcon>["name"]; text: string }) => (
  <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
    <AppIcon color="brand.primary" name={icon} size={22} />
    <AppText style={{ flex: 1 }} variant="body">
      {text}
    </AppText>
  </View>
);

export const HomeScreen = ({ navigation }: Props) => {
  const { studentProfile, user } = useAuth();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 1, ordering: "-created_at" });
  const quizzesQuery = useQuizzesQuery({ page_size: 1, ordering: "-created_at" });
  const attemptsQuery = useQuizAttemptsQuery({ status: "in_progress", page_size: 1, ordering: "-started_at" });
  const recommendationsQuery = useRecommendationsQuery();
  const activeJob = useLatestActiveAIJob();
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const mode = resolveHomeMode(
    {
      isLoading: studyPlansQuery.isLoading,
      isError: studyPlansQuery.isError,
      count: studyPlansQuery.data?.count,
    },
    {
      isLoading: quizzesQuery.isLoading,
      isError: quizzesQuery.isError,
      count: quizzesQuery.data?.count,
    },
  );

  const todayPlan = todayPlanQuery.data;
  const todayTasks = todayPlan?.tasks.slice(0, TODAY_TASK_LIMIT) ?? [];
  const todayTotal = todayPlan?.summary.total_tasks ?? 0;
  const inProgressAttempt = attemptsQuery.data?.results[0];
  const latestAdvice = [...(recommendationsQuery.data?.results ?? [])].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  )[0];
  const subjectsCount = userSubjectsQuery.data?.count ?? userSubjectsQuery.data?.results.length ?? 0;
  const hasNoSubjects =
    !userSubjectsQuery.isLoading && !userSubjectsQuery.isError && subjectsCount === 0;
  const hasIncompleteProfile = !studentProfile || studentProfile.is_setup_completed === false;
  const name = firstNameOf(user?.full_name);

  const runTaskAction = async (task: TodayTask, action: TaskActionType, successMessage: string) => {
    setPendingAction({ taskId: task.id, action });
    setFeedback(null);
    try {
      const request = { taskId: task.id, planId: task.plan.id };
      if (action === "complete") await completeMutation.mutateAsync(request);
      else if (action === "skip") await skipMutation.mutateAsync(request);
      else await reopenMutation.mutateAsync(request);
      setFeedback({ type: "success", message: successMessage });
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تحديث المهمة.";
      setFeedback({ type: "error", message });
    } finally {
      setPendingAction(null);
    }
  };

  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  const showContinue = (fahesAvailable && Boolean(inProgressAttempt)) || Boolean(activeJob);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
          <Image
            {...decorative}
            resizeMode="contain"
            source={assets.characters.khota.thumbnail}
            style={{ width: 56, height: 56 }}
          />
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="h2" weight="bold">
              {greetingFor(name)}
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {mode === "new"
                ? "ابدأ برفع أول ملف دراسي، ونلخّصه ونبني منه خطتك."
                : todayTotal > 0
                  ? `لديك ${todayTotal} من المهام اليوم.`
                  : "خطوة صغيرة اليوم تكفي."}
            </AppText>
          </View>
        </View>

        {hasIncompleteProfile || hasNoSubjects ? (
          <SectionCard>
            <AppText variant="title" weight="semiBold">
              {hasNoSubjects ? "اختر موادك" : "أكمل ملفك الدراسي"}
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {hasNoSubjects
                ? "نحتاج موادك لنربط بها الخطط والاختبارات."
                : "إكمال الملف اختياري، لكنه يجعل الخطط أدق."}
            </AppText>
            <AppButton
              fullWidth
              onPress={() => navigation.navigate(hasNoSubjects ? "SubjectsSelection" : "ProfileSetup")}
              size="sm"
              title={hasNoSubjects ? "اختيار المواد" : "إكمال الملف"}
              variant="secondary"
            />
          </SectionCard>
        ) : null}

        {mode === "loading" ? <AppLoading label="جاري تحميل الرئيسية..." /> : null}

        {mode === "unknown" ? (
          <AppErrorState
            description="تعذر معرفة حالة خططك واختباراتك الآن. تحقق من الاتصال وحاول مرة أخرى."
            imageSource={assets.empty.apiError}
            onAction={() => {
              void studyPlansQuery.refetch();
              void quizzesQuery.refetch();
            }}
            title="تعذر تحميل الرئيسية"
          />
        ) : null}

        {mode === "new" ? (
          <>
            <SectionCard>
              <AppText variant="title" weight="bold">
                ابدأ من ملفك الدراسي
              </AppText>
              <View style={{ gap: spacing.md }}>
                <Step icon="cloud-upload-outline" text="ارفع ملفًا أو محاضرة من موادك." />
                <Step icon="document-text-outline" text="اطلب من خلاصة ملخّصًا وبطاقات مراجعة." />
                <Step icon="calendar-outline" text="اطلب من خُطى خطة دراسية أو رتّبها بنفسك." />
              </View>
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("SourceUpload")}
                title="ارفع أول ملف دراسي"
              />
            </SectionCard>
            {rasheedAvailable ? (
              <AppEmptyState
                compact
                description="سأعطيك نصائح بعد أول اختبار تحلّه."
                imageSource={assets.characters.rasheed.advice}
                title="نصائح رشيد"
              />
            ) : null}
          </>
        ) : null}

        {mode === "returning" ? (
          <>
            {feedback?.type === "success" ? (
              <AppSuccessState
                compact
                action={{
                  label: "عرض مهام اليوم",
                  onPress: () => navigation.navigate("TodayTasks"),
                  variant: "secondary",
                }}
                description={feedback.message}
                imageSource={assets.success.taskCompleted}
                title="تم تحديث المهمة"
              />
            ) : null}
            {feedback?.type === "error" ? (
              <AppErrorState
                compact
                description={feedback.message}
                imageSource={assets.empty.apiError}
                title="تعذر تحديث المهمة"
              />
            ) : null}

            <View style={{ gap: spacing.md }}>
              <BaraqSectionHeader
                action={
                  <AppButton
                    onPress={() => navigation.navigate("TodayTasks")}
                    rightIcon={<AppIcon color="brand.primary" name="chevron-back" size={16} />}
                    size="sm"
                    title="عرض الكل"
                    variant="ghost"
                  />
                }
                showThread={false}
                title="اليوم"
              />
              {todayPlanQuery.isLoading ? (
                <AppLoading label="جاري تحميل مهام اليوم..." />
              ) : todayPlanQuery.isError ? (
                <AppErrorState
                  compact
                  description={todayPlanQuery.error.message}
                  imageSource={assets.empty.apiError}
                  onAction={() => void todayPlanQuery.refetch()}
                  title="تعذر تحميل مهام اليوم"
                />
              ) : todayTasks.length > 0 ? (
                <View style={{ gap: spacing.md }}>
                  {todayTasks.map((task) => (
                    <StudyTaskListItem
                      key={task.id}
                      actions={
                        <StudyTaskActionButtons
                          isCompleting={isActionPending(task.id, "complete")}
                          isReopening={isActionPending(task.id, "reopen")}
                          isSkipping={isActionPending(task.id, "skip")}
                          onComplete={() => void runTaskAction(task, "complete", "تم إكمال المهمة.")}
                          onReopen={() => void runTaskAction(task, "reopen", "تمت إعادة فتح المهمة.")}
                          onSkip={() => void runTaskAction(task, "skip", "تم تخطي المهمة.")}
                          status={task.status}
                        />
                      }
                      onPress={() =>
                        navigation.navigate("StudyTaskDetails", { taskId: task.id, planId: task.plan.id })
                      }
                      showPlan
                      task={task}
                    />
                  ))}
                </View>
              ) : (
                <AppEmptyState
                  compact
                  actionLabel="إنشاء خطة"
                  description="لا مهام مجدولة لليوم. أنشئ خطة لتظهر مهامك هنا."
                  imageSource={assets.empty.todayTasks}
                  onAction={() => navigation.navigate("Khota")}
                  title="لا توجد مهام اليوم"
                />
              )}
            </View>

            {showContinue ? (
              <View style={{ gap: spacing.md }}>
                <BaraqSectionHeader showThread={false} title="تابع" />
                {fahesAvailable && inProgressAttempt ? (
                  <SectionCard>
                    <AppText variant="title" weight="semiBold">
                      {inProgressAttempt.quiz.title}
                    </AppText>
                    <AppText color="text.secondary" variant="bodySmall">
                      اختبار لم تنهِه بعد.
                    </AppText>
                    <AppButton
                      fullWidth
                      onPress={() =>
                        navigation.navigate("QuizSolve", {
                          attemptId: inProgressAttempt.id,
                          quizId: inProgressAttempt.quiz.id,
                        })
                      }
                      size="sm"
                      title="متابعة الاختبار"
                    />
                  </SectionCard>
                ) : null}
                {activeJob ? (
                  <SectionCard>
                    <AppText variant="title" weight="semiBold">
                      {aiJobLabels[activeJob.task_type] ?? "جارٍ تجهيز طلبك"}
                    </AppText>
                    <AppButton
                      fullWidth
                      onPress={() => navigation.navigate("AIJobProgress", { jobId: activeJob.public_id })}
                      size="sm"
                      title="عرض التقدم"
                      variant="secondary"
                    />
                  </SectionCard>
                ) : null}
              </View>
            ) : null}

            {rasheedAvailable ? (
            <View style={{ gap: spacing.md }}>
              <BaraqSectionHeader showThread={false} title="نصيحة رشيد" />
              {recommendationsQuery.isLoading ? (
                <AppLoading label="جاري تحميل النصائح..." />
              ) : recommendationsQuery.isError ? (
                <AppErrorState
                  compact
                  description={recommendationsQuery.error.message}
                  imageSource={assets.empty.apiError}
                  onAction={() => void recommendationsQuery.refetch()}
                  title="تعذر تحميل النصائح"
                />
              ) : latestAdvice ? (
                <SectionCard>
                  <AppText variant="title" weight="semiBold">
                    {latestAdvice.title}
                  </AppText>
                  {latestAdvice.next_best_action ? (
                    <AppText color="text.secondary" variant="bodySmall">
                      {latestAdvice.next_best_action}
                    </AppText>
                  ) : null}
                  <AppButton
                    fullWidth
                    onPress={() =>
                      navigation.navigate("RecommendationDetails", { recommendationId: latestAdvice.id })
                    }
                    size="sm"
                    title="التفاصيل"
                    variant="secondary"
                  />
                </SectionCard>
              ) : (
                <AppEmptyState
                  compact
                  description="سأعطيك نصائح بعد أول اختبار تحلّه."
                  imageSource={assets.characters.rasheed.advice}
                  title="لا نصائح بعد"
                />
              )}
            </View>
            ) : null}

            <View style={{ gap: spacing.md }}>
              <BaraqSectionHeader showThread={false} title="ابدأ شيئًا جديدًا" />
              <View style={{ gap: spacing.sm }}>
                {kholasaAvailable ? (
                  <AppButton fullWidth onPress={() => navigation.navigate("Kholasa")} title="ملخّص جديد" />
                ) : null}
                {khotaAvailable ? (
                  <AppButton
                    fullWidth
                    onPress={() => navigation.navigate("Khota")}
                    title="خطة جديدة"
                    variant={kholasaAvailable ? "secondary" : "primary"}
                  />
                ) : null}
                {fahesAvailable ? (
                  <AppButton
                    fullWidth
                    onPress={() => navigation.navigate("AITaskForm", { character: "fahes" })}
                    title="اختبار جديد"
                    variant="secondary"
                  />
                ) : null}
                <AppButton
                  fullWidth
                  onPress={() => navigation.navigate("SourceUpload")}
                  title="رفع ملف"
                  variant="secondary"
                />
                <AppButton
                  fullWidth
                  onPress={() => navigateToTab(navigation, "Library")}
                  title="مكتبتي"
                  variant="ghost"
                />
              </View>
            </View>
          </>
        ) : null}
      </View>
    </AppShell>
  );
};
