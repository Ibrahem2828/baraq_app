import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { CharacterPlaceholder } from "../../../components/brand";
import { FeatureCard } from "../../../components/cards";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { AppStackParamList } from "../../../navigation/types";
import { useAppStore } from "../../../store/appStore";
import { spacing } from "../../../theme";
import { formatMinutes } from "../../../utils/formatters";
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

type Props = NativeStackScreenProps<AppStackParamList, "Home">;

type PendingAction = {
  taskId: number;
  action: TaskActionType;
} | null;

type TaskActionType = "complete" | "skip" | "reopen";

export const HomeScreen = ({ navigation }: Props) => {
  const resetSubjectsSelection = useAppStore((state) => state.resetSubjectsSelection);
  const { logout, studentProfile, user } = useAuth();
  const userSubjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const todayPlanQuery = useTodayPlanQuery();
  const studyPlansQuery = useStudyPlansQuery({ page_size: 3, ordering: "-created_at" });
  const completeMutation = useCompleteStudyTaskMutation();
  const skipMutation = useSkipStudyTaskMutation();
  const reopenMutation = useReopenStudyTaskMutation();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const selectedSubjects = userSubjectsQuery.data?.results ?? [];
  const selectedSubjectsCount = userSubjectsQuery.data?.count ?? selectedSubjects.length;
  const todayPlan = todayPlanQuery.data;
  const todayTasks = todayPlan?.tasks.slice(0, 3) ?? [];
  const latestPlans = studyPlansQuery.data?.results.slice(0, 3) ?? [];
  const firstName = user?.full_name?.trim().split(/\s+/)[0] ?? "طالب";

  const runTaskAction = async (
    task: TodayTask,
    action: TaskActionType,
    successMessage: string,
  ) => {
    setPendingAction({ taskId: task.id, action });
    setFeedbackMessage(null);

    try {
      if (action === "complete") {
        await completeMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else if (action === "skip") {
        await skipMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      } else {
        await reopenMutation.mutateAsync({ taskId: task.id, planId: task.plan.id });
      }

      setFeedbackMessage(successMessage);
    } catch (error) {
      const message =
        error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "تعذر تحديث المهمة.";
      setFeedbackMessage(message);
    } finally {
      setPendingAction(null);
    }
  };

  const isActionPending = (taskId: number, action: TaskActionType) =>
    pendingAction?.taskId === taskId && pendingAction?.action === action;

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["3xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppBadge label="MVP Beta" tone="green" />
          <AppText variant="h2" weight="bold">
            أهلًا {firstName}
          </AppText>
          <AppText color="text.secondary" variant="body">
            هذه لمحة سريعة من خُطى وفاحص وملفك الدراسي.
          </AppText>
        </View>

        <CharacterPlaceholder
          characterKey="khota"
          compact
          subtitle="خُطى يرتّب اليوم، وفاحص يجهّز الاختبارات عند الحاجة."
          title="لوحة الطالب"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ gap: spacing.xs }}>
            <AppText variant="title" weight="bold">
              ملفك الدراسي
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {user?.full_name || user?.email || "تم تسجيل الدخول بنجاح."}
            </AppText>
          </View>

          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge
              label={studentProfile?.is_setup_completed ? "الملف مكتمل" : "الملف غير مكتمل"}
              tone={studentProfile?.is_setup_completed ? "success" : "warning"}
            />
            {studentProfile?.education_stage_name ? (
              <AppBadge label={studentProfile.education_stage_name} tone="blue" />
            ) : null}
            {studentProfile?.grade_level ? (
              <AppBadge label={studentProfile.grade_level} tone="purple" />
            ) : null}
          </View>

          {userSubjectsQuery.isError ? (
            <AppText color="semantic.error" variant="bodySmall">
              فشل تحميل موادك المختارة: {userSubjectsQuery.error.message}
            </AppText>
          ) : (
            <View style={{ gap: spacing.xs }}>
              <AppText color="brand.blue" variant="h2" weight="bold">
                {userSubjectsQuery.isLoading ? "..." : selectedSubjectsCount}
              </AppText>
              <AppText color="text.secondary" variant="bodySmall">
                مواد مختارة
              </AppText>
              <AppText color="text.muted" variant="caption">
                {userSubjectsQuery.isLoading
                  ? "جاري تحميل المواد..."
                  : selectedSubjects.slice(0, 2).map((item) => item.subject.name).join("، ") ||
                    "لم يتم تحميل أسماء المواد بعد"}
              </AppText>
            </View>
          )}
        </AppCard>

        <View style={{ gap: spacing.md }}>
          <View
            style={{
              flexDirection: getDirectionalRow(),
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <AppText variant="title" weight="bold">
              خطة اليوم
            </AppText>
            <AppButton
              onPress={() => navigation.navigate("TodayTasks")}
              size="sm"
              title="مهام اليوم"
              variant="ghost"
            />
          </View>

          {todayPlanQuery.isLoading ? (
            <AppLoading label="جاري تحميل خطة اليوم..." />
          ) : todayPlanQuery.isError ? (
            <AppErrorState
              message={todayPlanQuery.error.message}
              onRetry={() => void todayPlanQuery.refetch()}
              title="فشل تحميل خطة اليوم"
            />
          ) : todayPlan && todayPlan.summary.total_tasks > 0 ? (
            <View style={{ gap: spacing.md }}>
              <TodaySummaryCard summary={todayPlan.summary} />
              {feedbackMessage ? (
                <AppText color="brand.primary" variant="bodySmall">
                  {feedbackMessage}
                </AppText>
              ) : null}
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
              onAction={() => navigation.navigate("StudyPlanCreate")}
              title="لا توجد مهام اليوم"
            />
          )}
        </View>

        <View style={{ gap: spacing.md }}>
          <View
            style={{
              flexDirection: getDirectionalRow(),
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <AppText variant="title" weight="bold">
              خططي الدراسية
            </AppText>
            <AppButton
              onPress={() => navigation.navigate("StudyPlans")}
              size="sm"
              title="عرض الكل"
              variant="ghost"
            />
          </View>

          {studyPlansQuery.isLoading ? (
            <AppLoading label="جاري تحميل الخطط..." />
          ) : studyPlansQuery.isError ? (
            <AppErrorState
              message={studyPlansQuery.error.message}
              onRetry={() => void studyPlansQuery.refetch()}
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
            <FeatureCard
              actionLabel="إنشاء خطة"
              description="ابدأ بخطة واحدة مرتبطة بإحدى موادك المختارة."
              onPress={() => navigation.navigate("StudyPlanCreate")}
              title="لا توجد خطط دراسية بعد"
              tone="green"
            />
          )}
        </View>

        <FeatureCard
          actionLabel="اختباراتي"
          description="أنشئ اختبارًا سريعًا أو ارجع إلى اختباراتك السابقة مع فاحص."
          onPress={() => navigation.navigate("QuizList")}
          title="فاحص"
          tone="blue"
        />

        <View style={{ gap: spacing.md }}>
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("TodayTasks")}
            title="مهام اليوم"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("WeekPlan")}
            title="خطة الأسبوع"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("QuizCreate")}
            title="إنشاء اختبار سريع"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("Profile")}
            title="الملف الشخصي"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("Settings")}
            title="الإعدادات"
            variant="secondary"
          />
          <AppButton
            fullWidth
            onPress={resetSubjectsSelection}
            title="اختيار أو تعديل المواد"
            variant="ghost"
          />
          {__DEV__ ? (
            <AppButton
              fullWidth
              onPress={() => navigation.navigate("DesignSystemPreview")}
              title="Design System Preview"
              variant="ghost"
            />
          ) : null}
          <AppButton fullWidth onPress={logout} title="تسجيل الخروج" variant="danger" />
        </View>
      </View>
    </AppScreen>
  );
};
