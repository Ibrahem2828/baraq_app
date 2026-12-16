import React, { useMemo, useState } from "react";
import { Image, ImageBackground, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { FeatureCard, StatCard } from "../../../components/cards";
import { AppShell } from "../../../components/layout";
import { BaraqSectionHeader } from "../../../design/components";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useAuth } from "../../../hooks/useAuth";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing, withOpacity } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import {
  useCompleteStudyTaskMutation,
  useReopenStudyTaskMutation,
  useSkipStudyTaskMutation,
  useStudyPlansQuery,
  useTodayPlanQuery,
} from "../../studyPlans/api/studyPlansQueries";
import {
  StudyPlanCard,
  StudyTaskActionButtons,
  StudyTaskListItem,
  TodaySummaryCard,
} from "../../studyPlans/components";
import type { TodayTask } from "../../studyPlans/types";
import { useQuizzesQuery } from "../../quizzes/api/quizzesQueries";
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

type PendingAction = {
  taskId: number;
  action: TaskActionType;
} | null;

type TaskActionType = "complete" | "skip" | "reopen";

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export const HomeScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const { studentProfile, user } = useAuth();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 3, ordering: "-created_at" });
  const quizzesQuery = useQuizzesQuery({ page_size: 1, ordering: "-created_at" });
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const selectedSubjects = userSubjectsQuery.data?.results ?? [];
  const selectedSubjectsCount = userSubjectsQuery.data?.count ?? selectedSubjects.length;
  const todayPlan = todayPlanQuery.data;
  const todayTasks = todayPlan?.tasks.slice(0, 2) ?? [];
  const latestPlans = studyPlansQuery.data?.results.slice(0, 2) ?? [];
  const quizCount = quizzesQuery.data?.count ?? quizzesQuery.data?.results.length ?? 0;
  const latestQuiz = quizzesQuery.data?.results[0];
  const firstName = user?.full_name?.trim().split(/\s+/)[0] ?? "طالب";

  const hasIncompleteProfile = !studentProfile || studentProfile.is_setup_completed === false;
  const hasNoSubjects =
    !userSubjectsQuery.isLoading && !userSubjectsQuery.isError && selectedSubjectsCount === 0;

  const dailyMessage = useMemo(() => {
    if (todayPlan?.summary.total_tasks) {
      return `لديك ${todayPlan.summary.total_tasks} مهام اليوم. ابدأ بالأخف ثم انتقل إلى الأهم.`;
    }

    if (hasNoSubjects) {
      return "ابدأ باختيار موادك لتظهر لك الخطط والاختبارات المناسبة.";
    }

    return "ابدأ خطوة صغيرة اليوم، وخُطى سيتكفّل بالباقي.";
  }, [hasNoSubjects, todayPlan?.summary.total_tasks]);

  const runTaskAction = async (
    task: TodayTask,
    action: TaskActionType,
    successMessage: string,
  ) => {
    setPendingAction({ taskId: task.id, action });
    setFeedback(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else {
        await reopenMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      }

      setFeedback({
        type: "success",
        message: successMessage,
      });
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تحديث المهمة.";

      setFeedback({
        type: "error",
        message,
      });
    } finally {
      setPendingAction(null);
    }
  };

  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <ImageBackground
          imageStyle={{ borderRadius: radius["2xl"] }}
          resizeMode="cover"
          source={assets.backgrounds.homeSoftGems}
          style={{
            overflow: "hidden",
            borderRadius: radius["2xl"],
            padding: spacing.xl,
          }}
        >
          <View style={{ gap: spacing.xl }}>
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <View style={{ gap: spacing.xs, flex: 1 }}>
                <AppBadge
                  icon={<AppIcon color="brand.blue" name="sparkles" size={13} />}
                  label="Baraq Home"
                  tone="blue"
                />
                <AppText variant="h2" weight="bold">
                  أهلًا {firstName}
                </AppText>
                <AppText color="text.secondary" variant="body">
                  {dailyMessage}
                </AppText>
              </View>
              <View
                style={{
                  width: 72,
                  height: 72,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radius.full,
                  backgroundColor: withOpacity(colors.neutral.white, 88),
                }}
              >
                <Image
                  resizeMode="contain"
                  source={assets.logos.icon}
                  style={{ width: 44, height: 44 }}
                />
              </View>
            </View>

            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                gap: spacing.md,
              }}
            >
              <Image
                resizeMode="contain"
                source={assets.characters.khota.happy}
                style={{ width: 112, height: 112 }}
              />
              <View style={{ flex: 1, gap: spacing.sm }}>
                <AppText variant="title" weight="bold">
                  الرئيسية أصبحت نقطة الانطلاق
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  انتقل الآن مباشرة إلى الخطط، الاختبارات، أو تحسين ملفك الدراسي من مكان واحد.
                </AppText>
              </View>
            </View>
          </View>
        </ImageBackground>

        <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
          <View style={{ flexBasis: "48%", flexGrow: 1 }}>
            <StatCard
              subtitle="المجدول لليوم الحالي"
              title="مهام اليوم"
              tone="red"
              value={todayPlanQuery.isLoading ? "..." : String(todayPlan?.summary.total_tasks ?? 0)}
            />
          </View>
          <View style={{ flexBasis: "48%", flexGrow: 1 }}>
            <StatCard
              subtitle="الخطط الحالية"
              title="الخطط"
              tone="green"
              value={studyPlansQuery.isLoading ? "..." : String(studyPlansQuery.data?.count ?? latestPlans.length)}
            />
          </View>
          <View style={{ flexBasis: "48%", flexGrow: 1 }}>
            <StatCard
              subtitle="المواد المختارة"
              title="المواد"
              tone="blue"
              value={userSubjectsQuery.isLoading ? "..." : String(selectedSubjectsCount)}
            />
          </View>
          <View style={{ flexBasis: "48%", flexGrow: 1 }}>
            <StatCard
              subtitle={latestQuiz?.title || "لم يتم إنشاء اختبار بعد"}
              title="الاختبارات"
              tone="purple"
              value={quizzesQuery.isLoading ? "..." : String(quizCount)}
            />
          </View>
        </View>

        {hasIncompleteProfile ? (
          <FeatureCard
            actionLabel="إكمال الملف"
            description="إكمال الملف الدراسي اختياري، لكنه يجعل الخطط والتجربة أدق."
            onPress={() => navigation.navigate("ProfileSetup")}
            title="أكمل ملفك الدراسي"
            tone="gold"
          />
        ) : null}

        {hasNoSubjects ? (
          <FeatureCard
            actionLabel="اختيار المواد"
            description="اختيار المواد لا يمنعك من الاستخدام الآن، لكنه مطلوب لإنشاء خطط واختبارات مرتبطة بموادك."
            onPress={() => navigation.navigate("SubjectsSelection")}
            title="اختر موادك"
            tone="purple"
          />
        ) : null}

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
          <AppCard style={{ gap: spacing.lg }} variant="elevated">
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <View style={{ gap: spacing.xs, flex: 1 }}>
                <AppText variant="title" weight="bold">
                  خُطى
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  مهام اليوم وخطة الأسبوع وإنشاء الخطط الدراسية.
                </AppText>
              </View>
              <Image
                resizeMode="contain"
                source={assets.characters.khota.pointing}
                style={{ width: 74, height: 74 }}
              />
            </View>
            <View style={{ gap: spacing.sm }}>
              <AppButton fullWidth onPress={() => navigation.navigate("TodayTasks")} title="مهام اليوم" />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("WeekPlan")}
                title="خطة الأسبوع"
                variant="secondary"
              />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("StudyPlanCreate")}
                title="إنشاء خطة"
                variant="ghost"
              />
            </View>
          </AppCard>

          <AppCard style={{ gap: spacing.lg }} variant="elevated">
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <View style={{ gap: spacing.xs, flex: 1 }}>
                <AppText variant="title" weight="bold">
                  فاحص
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  استعرض اختباراتك أو أنشئ اختبارًا جديدًا من المادة المناسبة.
                </AppText>
              </View>
              <Image
                resizeMode="contain"
                source={assets.characters.fahes.quiz}
                style={{ width: 74, height: 74 }}
              />
            </View>
            <View style={{ gap: spacing.sm }}>
              <AppButton fullWidth onPress={() => navigateToTab(navigation, "Quizzes")} title="اختباراتي" />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("QuizCreate")}
                title="إنشاء اختبار"
                variant="secondary"
              />
            </View>
          </AppCard>

          <AppCard style={{ gap: spacing.lg }} variant="elevated">
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <View style={{ gap: spacing.xs, flex: 1 }}>
                <AppText variant="title" weight="bold">
                  رشيد
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  حسّن إعداداتك وملفك وموادك بدون أي خطوات إلزامية.
                </AppText>
              </View>
              <Image
                resizeMode="contain"
                source={assets.characters.rasheed.advice}
                style={{ width: 74, height: 74 }}
              />
            </View>
            <View style={{ gap: spacing.sm }}>
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("ProfileSetup")}
                title={hasIncompleteProfile ? "إكمال الملف" : "تعديل الملف"}
              />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("SubjectsSelection")}
                title="اختيار المواد"
                variant="secondary"
              />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("Rasheed")}
                title="نصائح رشيد"
                variant="ghost"
              />
            </View>
          </AppCard>

          <AppCard style={{ gap: spacing.lg }} variant="elevated">
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <View style={{ gap: spacing.xs, flex: 1 }}>
                <AppText variant="title" weight="bold">
                  مكتبتي الدراسية
                </AppText>
                <AppText color="text.secondary" variant="bodySmall">
                  نظّم ملفاتك ومحاضراتك في مجلدات، واستخدمها مع خُطى وفاحص ورشيد.
                </AppText>
              </View>
              <Image
                resizeMode="contain"
                source={assets.characters.rasheed.pointing}
                style={{ width: 74, height: 74 }}
              />
            </View>
            <View style={{ gap: spacing.sm }}>
              <AppButton fullWidth onPress={() => navigateToTab(navigation, "Library")} title="فتح المكتبة" />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("SourceUpload")}
                title="رفع مصدر"
                variant="secondary"
              />
            </View>
          </AppCard>
        </View>

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader
            action={
              <AppButton
                onPress={() => navigation.navigate("TodayTasks")}
                rightIcon={<AppIcon color="brand.primary" name="chevron-back" size={16} />}
                size="sm"
                title="كل المهام"
                variant="ghost"
              />
            }
            showThread={false}
            title="خطة اليوم"
          />

          {todayPlanQuery.isLoading ? (
            <AppLoading label="جاري تحميل خطة اليوم..." />
          ) : todayPlanQuery.isError ? (
            <AppErrorState
              description={todayPlanQuery.error.message}
              imageSource={assets.empty.apiError}
              onAction={() => void todayPlanQuery.refetch()}
              title="فشل تحميل خطة اليوم"
            />
          ) : todayPlan && todayPlan.summary.total_tasks > 0 ? (
            <View style={{ gap: spacing.md }}>
              <TodaySummaryCard summary={todayPlan.summary} />
              {todayTasks.map((task) => (
                <StudyTaskListItem
                  key={task.id}
                  actions={
                    <StudyTaskActionButtons
                      isCompleting={isActionPending(task.id, "complete")}
                      isReopening={isActionPending(task.id, "reopen")}
                      isSkipping={isActionPending(task.id, "skip")}
                      onComplete={() => void runTaskAction(task, "complete", "تم إكمال المهمة بنجاح.")}
                      onReopen={() => void runTaskAction(task, "reopen", "تمت إعادة فتح المهمة.")}
                      onSkip={() => void runTaskAction(task, "skip", "تم تأجيل المهمة.")}
                      status={task.status}
                    />
                  }
                  onPress={() =>
                    navigation.navigate("StudyTaskDetails", {
                      taskId: task.id,
                      planId: task.plan.id,
                    })
                  }
                  showPlan
                  task={task}
                />
              ))}
            </View>
          ) : (
            <AppEmptyState
              actionLabel="إنشاء خطة"
              description="لا توجد مهام مجدولة لليوم بعد. أنشئ خطة لتظهر مهامك هنا."
              imageSource={assets.empty.todayTasks}
              onAction={() => navigation.navigate("StudyPlanCreate")}
              title="لا توجد مهام اليوم"
            />
          )}
        </View>

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader
            action={
              <AppButton
                onPress={() => navigateToTab(navigation, "Plans")}
                rightIcon={<AppIcon color="brand.primary" name="chevron-back" size={16} />}
                size="sm"
                title="عرض الكل"
                variant="ghost"
              />
            }
            showThread={false}
            title="خططي الدراسية"
          />

          {studyPlansQuery.isLoading ? (
            <AppLoading label="جاري تحميل الخطط..." />
          ) : studyPlansQuery.isError ? (
            <AppErrorState
              description={studyPlansQuery.error.message}
              imageSource={assets.empty.apiError}
              onAction={() => void studyPlansQuery.refetch()}
              title="فشل تحميل الخطط"
            />
          ) : latestPlans.length > 0 ? (
            <View style={{ gap: spacing.md }}>
              {latestPlans.map((plan) => (
                <StudyPlanCard
                  key={plan.id}
                  onPress={() => navigation.navigate("StudyPlanDetails", { planId: plan.id })}
                  plan={plan}
                />
              ))}
            </View>
          ) : (
            <AppEmptyState
              actionLabel="إنشاء خطة"
              description="ابدأ بخطة واحدة مرتبطة بمادة من موادك المختارة."
              imageSource={assets.empty.studyPlans}
              onAction={() => navigation.navigate("StudyPlanCreate")}
              title="لا توجد خطط دراسية بعد"
            />
          )}
        </View>
      </View>
    </AppShell>
  );
};
