import { ui } from "../../../config/language";
import React, { useMemo, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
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
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { useProjectsQuery } from "../api/projectsQueries";
import type { ProjectStatus } from "../types";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

type StatusFilter = "all" | ProjectStatus;

const statusFilters: { label: string; value: StatusFilter }[] = [
  { label: "الكل", value: "all" },
  { label: "النشطة", value: "active" },
  { label: "مؤرشفة", value: "archived" },
];

export const ProjectsScreen = ({ navigation }: Props) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("active");

  const filters = useMemo(
    () => ({
      page_size: 30,
      ordering: "-updated_at",
      search: search.trim() || undefined,
      status: status === "all" ? undefined : status,
    }),
    [search, status],
  );

  const projectsQuery = useProjectsQuery(filters);
  const projects = projectsQuery.data?.results ?? [];
  const hasFilters = Boolean(search.trim()) || status !== "active";
  const insets = useSafeAreaInsets();

  return (
    <AppShell
      backgroundColor="surface.background"
    >
      <FlatList
        testID="projects-list"
        data={projectsQuery.isLoading || projectsQuery.isError ? [] : projects}
        keyExtractor={(project) => project.public_id}
        contentContainerStyle={{ flexGrow: 1, gap: spacing.md, paddingBottom: spacing["2xl"] + insets.bottom }}
        refreshControl={<RefreshControl onRefresh={() => void projectsQuery.refetch()} refreshing={projectsQuery.isRefetching} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={<View style={{ gap: spacing["2xl"], marginBottom: spacing.md }}>
        <BaraqSectionHeader
          showThread={false}
          title={ui("المشاريع")}
        />

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          onPress={() => navigation.navigate("ProjectCreate")}
          title={ui("مشروع جديد")}
        />

        <View style={{ gap: spacing.md }}>
          <AppTextInput
            label={ui("بحث")}
            leftElement={<AppIcon color="text.muted" name="search-outline" size={18} />}
            onChangeText={setSearch}
            placeholder={ui("ابحث بعنوان المشروع")}
            value={search}
          />
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            {statusFilters.map((filter) => (
              <AppChip
                key={filter.value}
                label={ui(filter.label)}
                onPress={() => setStatus(filter.value)}
                selected={status === filter.value}
              />
            ))}
          </View>
        </View>

        {projects.length > 0 && !projectsQuery.isLoading && !projectsQuery.isError ? (
          <BaraqSectionHeader description={`${projects.length} ${ui("مشروع")}`} showThread={false} title={ui("مشاريعي")} />
        ) : null}
      </View>}
      ListEmptyComponent={projectsQuery.isLoading ? (
          <AppLoading label={ui("جاري تحميل المشاريع...")} size="large" />
        ) : projectsQuery.isError ? (
          <AppErrorState
            description={projectsQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void projectsQuery.refetch()}
            title={ui("فشل تحميل المشاريع")}
          />
        ) : (
          <AppEmptyState
            actionLabel={hasFilters ? undefined : ui("إنشاء مشروع")}
            description={
              hasFilters
                ? ui("جرّب تعديل حالة الفلترة الحالية أو مسح البحث.")
                : ui("أنشئ مشروع لتجميع مصادر مادة أو مشروع دراسي معيّن في مكان واحد.")
            }
            imageSource={hasFilters ? assets.empty.noResults : assets.empty.subjects}
            onAction={hasFilters ? undefined : () => navigation.navigate("ProjectCreate")}
            secondaryActionLabel={hasFilters ? ui("مسح البحث") : undefined}
            onSecondaryAction={hasFilters ? () => setSearch("") : undefined}
            title={hasFilters ? ui("لا توجد نتائج مطابقة") : ui("لا توجد مشاريع بعد")}
          />
        )}
      renderItem={({ item: project, index }) => (
              <FadeInView delay={Math.min(index, 6) * 60}>
                <AppCard
                  onPress={() => navigation.navigate("ProjectDetails", { projectId: project.public_id })}
                  style={{ gap: spacing.xs, borderStartWidth: 4, borderStartColor: project.color || undefined }}
                  variant="elevated"
                >
                  <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", justifyContent: "space-between" }}>
                    <AppText variant="title" weight="bold">
                      {project.title}
                    </AppText>
                    {project.status === "archived" ? (
                      <View
                        style={{
                          paddingHorizontal: spacing.sm,
                          paddingVertical: 2,
                          borderRadius: radius.full,
                          backgroundColor: "surface.muted",
                        }}
                      >
                        <AppText color="text.muted" variant="caption">{ui("مؤرشفة")}</AppText>
                      </View>
                    ) : null}
                  </View>
                  {project.goal ? (
                    <AppText color="text.secondary" numberOfLines={2} variant="bodySmall">
                      {project.goal}
                    </AppText>
                  ) : null}
                  <View style={{ flexDirection: getDirectionalRow(), gap: spacing.md }}>
                    <AppText color="text.muted" variant="caption">
                      {project.source_count}{" "}{ui("مصدر")}</AppText>
                    <AppText color="text.muted" variant="caption">
                      {project.ai_job_count}{" "}{ui("تفاعل ذكي")}</AppText>
                  </View>
                </AppCard>
              </FadeInView>
      )}
      />
    </AppShell>
  );
};
