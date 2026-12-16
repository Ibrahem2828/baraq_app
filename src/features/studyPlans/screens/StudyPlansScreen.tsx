import React, { useMemo, useState } from "react";
import { RefreshControl, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { FadeInView } from "../../../components/animated";
import {
  AppButton,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { CharacterHeroCard } from "../../characters/components/CharacterHeroCard";
import { useStudyPlansQuery } from "../api/studyPlansQueries";
import { StudyPlanCard } from "../components";
import type { StudyPlanStatus } from "../types";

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
  const { colors } = useAppTheme();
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
  const plans = studyPlansQuery.data?.results ?? [];
  const hasFilters = Boolean(search.trim()) || status !== "all";

  return (
    <AppShell
      backgroundColor="surface.background"
      refreshControl={
        <RefreshControl onRefresh={() => void studyPlansQuery.refetch()} refreshing={studyPlansQuery.isRefetching} />
      }
      scroll
    >
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor={colors.characters.khota}
          description="تابع خططك الحالية وأنشئ خطة جديدة بحسب موادك المختارة."
          imageSource={assets.characters.khota.full}
          name="خُطى"
          role="تنظيم اليوم والخطط"
          statusLabel="متاح"
          title="خططك الدراسية"
        />

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          onPress={() => navigation.navigate("AITaskForm", { character: "khota" })}
          title="إنشاء خطة جديدة"
        />

        <View style={{ flexDirection: getDirectionalRow(), gap: spacing.md }}>
          <AppButton
            leftIcon={<AppIcon color="text.primary" name="today-outline" size={18} />}
            onPress={() => navigation.navigate("TodayTasks")}
            style={{ flex: 1 }}
            title="مهام اليوم"
            variant="secondary"
          />
          <AppButton
            leftIcon={<AppIcon color="text.primary" name="calendar-outline" size={18} />}
            onPress={() => navigation.navigate("WeekPlan")}
            style={{ flex: 1 }}
            title="خطة الأسبوع"
            variant="secondary"
          />
        </View>

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader showThread={false} title="تصفية الخطط" />
          <AppTextInput
            label="بحث"
            leftElement={<AppIcon color="text.muted" name="search-outline" size={18} />}
            onChangeText={setSearch}
            placeholder="ابحث بعنوان الخطة أو المادة"
            value={search}
          />
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            {statusFilters.map((filter) => (
              <AppChip
                key={filter.value}
                label={filter.label}
                onPress={() => setStatus(filter.value)}
                selected={status === filter.value}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <AppText color="text.secondary" variant="bodySmall">
            البحث الحالي: {search.trim() || "بدون بحث"}
          </AppText>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="close-circle-outline" size={16} />}
            onPress={() => setSearch("")}
            size="sm"
            title="مسح البحث"
            variant="ghost"
          />
        </View>

        {studyPlansQuery.isLoading ? (
          <AppLoading label="جاري تحميل الخطط..." size="large" />
        ) : studyPlansQuery.isError ? (
          <AppErrorState
            description={studyPlansQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void studyPlansQuery.refetch()}
            title="فشل تحميل الخطط"
          />
        ) : plans.length === 0 ? (
          <AppEmptyState
            actionLabel={hasFilters ? undefined : "إنشاء خطة"}
            description={
              hasFilters
                ? "جرّب تعديل حالة الفلترة الحالية أو مسح البحث."
                : "ابدأ بخطة خفيفة لمادة واحدة، ثم وسّعها لاحقًا."
            }
            imageSource={hasFilters ? assets.empty.noResults : assets.empty.studyPlans}
            onAction={hasFilters ? undefined : () => navigation.navigate("AITaskForm", { character: "khota" })}
            secondaryActionLabel={hasFilters ? "مسح البحث" : undefined}
            onSecondaryAction={hasFilters ? () => setSearch("") : undefined}
            title={hasFilters ? "لا توجد نتائج مطابقة" : "لا توجد خطط دراسية بعد"}
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader description={`${plans.length} خطة`} showThread={false} title="خططي الدراسية" />
            {plans.map((plan, index) => (
              <FadeInView delay={index * 60} key={plan.id}>
                <StudyPlanCard
                  onPress={() => navigation.navigate("StudyPlanDetails", { planId: plan.id })}
                  plan={plan}
                />
              </FadeInView>
            ))}
          </View>
        )}
      </View>
    </AppShell>
  );
};
