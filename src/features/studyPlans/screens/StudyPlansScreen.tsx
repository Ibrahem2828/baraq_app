import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppTextInput } from "../../../components/forms";
import {
  AppButton,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppScreen,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useStudyPlansQuery } from "../api/studyPlansQueries";
import { StudyPlanCard } from "../components";
import type { StudyPlanStatus } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "StudyPlans">;

type StatusFilter = "all" | StudyPlanStatus;

const statusFilters: Array<{ label: string; value: StatusFilter }> = [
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
  const plans = studyPlansQuery.data?.results ?? [];
  const hasFilters = Boolean(search.trim()) || status !== "all";

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            خططي الدراسية
          </AppText>
          <AppText color="text.secondary" variant="body">
            تابع خططك الحالية وأنشئ خطة جديدة حسب موادك المختارة.
          </AppText>
        </View>

        <AppButton
          fullWidth
          onPress={() => navigation.navigate("StudyPlanCreate")}
          title="إنشاء خطة جديدة"
        />

        <View style={{ gap: spacing.md }}>
          <AppTextInput
            label="بحث"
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

        {studyPlansQuery.isLoading ? (
          <AppLoading label="جاري تحميل الخطط..." size="large" />
        ) : studyPlansQuery.isError ? (
          <AppErrorState
            message={studyPlansQuery.error.message}
            onRetry={() => void studyPlansQuery.refetch()}
            title="فشل تحميل الخطط"
          />
        ) : plans.length === 0 ? (
          <AppEmptyState
            actionLabel={hasFilters ? undefined : "إنشاء خطة"}
            description={
              hasFilters
                ? "جرّب تعديل البحث أو الفلتر الحالي."
                : "ابدأ بخطة خفيفة لمادة واحدة، ثم وسّعها لاحقًا."
            }
            onAction={hasFilters ? undefined : () => navigation.navigate("StudyPlanCreate")}
            title={hasFilters ? "لا توجد نتائج مطابقة" : "لا توجد خطط دراسية بعد"}
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {plans.map((plan) => (
              <StudyPlanCard
                key={plan.id}
                onPress={() => navigation.navigate("StudyPlanDetails", { planId: plan.id })}
                plan={plan}
              />
            ))}
          </View>
        )}
      </View>
    </AppScreen>
  );
};
