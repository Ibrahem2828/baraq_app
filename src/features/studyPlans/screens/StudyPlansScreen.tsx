import { ui } from "../../../config/language";
import React, { useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppButton,
  AppCard,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppListRow,
  AppLoading,
  AppProgressBar,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useStudyPlansQuery, useTodayPlanQuery } from "../api/studyPlansQueries";
import { StudyPlanCard } from "../components";
import type { StudyPlanStatus } from "../types";
import { CompanionHeading } from "../../characters/components/CompanionRail";
import { describeToday } from "../utils/todaySummary";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

type StatusFilter = "all" | StudyPlanStatus;

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: "الكل", value: "all" },
  { label: "النشطة", value: "active" },
  { label: "المكتملة", value: "completed" },
  { label: "المسودات", value: "draft" },
  { label: "الملغاة", value: "cancelled" },
];

export const StudyPlansScreen = ({ navigation }: Props) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const filters = useMemo(
    () => ({
      page_size: 20,
      ordering: "-created_at",
      search: search.trim() || undefined,
      status: status === "all" ? undefined : status,
    }),
    [search, status],
  );

  const studyPlansQuery = useStudyPlansQuery(filters);
  const todayQuery = useTodayPlanQuery();
  const today = todayQuery.data?.summary;
  const plans = studyPlansQuery.data?.results ?? [];
  const hasFilters = Boolean(search.trim()) || status !== "all";
  const insets = useSafeAreaInsets();

  return (
    <AppShell
      backgroundColor="surface.background"
    >
      <FlatList
        testID="study-plans-list"
        data={studyPlansQuery.isLoading || studyPlansQuery.isError ? [] : plans}
        keyExtractor={(plan) => String(plan.id)}
        contentContainerStyle={{ flexGrow: 1, gap: spacing.md, paddingBottom: spacing["2xl"] + insets.bottom }}
        refreshControl={<RefreshControl onRefresh={() => void studyPlansQuery.refetch()} refreshing={studyPlansQuery.isRefetching} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={<View style={{ gap: spacing["2xl"], marginBottom: spacing.md }}>
        <CompanionHeading character="khota" title={ui("خطط خُطى")} />
        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppListRow
            description={describeToday(today)}
            icon="today-outline"
            iconColor="brand.primary"
            label={ui("اليوم")}
            onPress={() => navigation.navigate("TodayTasks")}
          />
          {today && today.total_tasks > 0 ? (
            <AppProgressBar progress={today.completed_tasks / today.total_tasks} tone="green" />
          ) : null}
        </AppCard>

        <View style={{ flexDirection: getDirectionalRow(), gap: spacing.md }}>
          <AppButton
            leftIcon={<AppIcon color="text.primary" name="calendar-outline" size={18} />}
            onPress={() => navigation.navigate("WeekPlan")}
            style={{ flex: 1 }}
            title={ui("الأسبوع")}
            variant="secondary"
          />
          <AppButton
            leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
            onPress={() => navigation.navigate("AITaskForm", { character: "khota" })}
            style={{ flex: 1 }}
            title={ui("خطة جديدة")}
          />
        </View>

        <View style={{ gap: spacing.md }}>
          <AppTextInput
            leftElement={<AppIcon color="text.muted" name="search-outline" size={18} />}
            onChangeText={setSearch}
            placeholder={ui("ابحث بعنوان الخطة أو المادة")}
            value={search}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
              {statusFilters.map((filter) => (
                <AppChip
                  key={filter.value}
                  label={ui(filter.label)}
                  onPress={() => setStatus(filter.value)}
                  selected={status === filter.value}
                />
              ))}
            </View>
          </ScrollView>
        </View>

        {plans.length > 0 && !studyPlansQuery.isLoading && !studyPlansQuery.isError ? (
          <BaraqSectionHeader description={`${plans.length} ${ui("خطة")}`} showThread={false} title={ui("خططي")} />
        ) : null}
      </View>}
      ListEmptyComponent={studyPlansQuery.isLoading ? (
          <AppLoading label={ui("جاري تحميل الخطط...")} size="large" />
        ) : studyPlansQuery.isError ? (
          <AppErrorState
            description={studyPlansQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void studyPlansQuery.refetch()}
            title={ui("فشل تحميل الخطط")}
          />
        ) : (
          <AppEmptyState
            actionLabel={hasFilters ? undefined : ui("إنشاء خطة")}
            description={
              hasFilters
                ? ui("جرّب تعديل حالة الفلترة الحالية أو مسح البحث.")
                : ui("ابدأ بخطة خفيفة لمادة واحدة، ثم وسّعها لاحقًا.")
            }
            imageSource={hasFilters ? assets.empty.noResults : assets.empty.studyPlans}
            onAction={hasFilters ? undefined : () => navigation.navigate("AITaskForm", { character: "khota" })}
            secondaryActionLabel={hasFilters ? ui("مسح البحث") : undefined}
            onSecondaryAction={hasFilters ? () => setSearch("") : undefined}
            title={hasFilters ? ui("لا توجد نتائج مطابقة") : ui("لا توجد خطط دراسية بعد")}
          />
        )}
      renderItem={({ item: plan, index }) => (
              <FadeInView delay={Math.min(index, 6) * 60}>
                <StudyPlanCard
                  onPress={() => navigation.navigate("StudyPlanDetails", { planId: plan.id })}
                  plan={plan}
                />
              </FadeInView>
      )}
      />
    </AppShell>
  );
};
