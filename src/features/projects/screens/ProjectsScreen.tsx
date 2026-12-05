import React, { useMemo, useState } from "react";
import { RefreshControl, View } from "react-native";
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

  return (
    <AppShell
      backgroundColor="surface.background"
      refreshControl={
        <RefreshControl onRefresh={() => void projectsQuery.refetch()} refreshing={projectsQuery.isRefetching} />
      }
      scroll
    >
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description="مساحة عمل تجمع مصادرك وخططك واختباراتك وتفاعلاتك مع شخصيات برّاق تحت هدف واحد."
          title="مساحات العمل"
        />

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          onPress={() => navigation.navigate("ProjectCreate")}
          title="مساحة عمل جديدة"
        />

        <View style={{ gap: spacing.md }}>
          <AppTextInput
            label="بحث"
            leftElement={<AppIcon color="text.muted" name="search-outline" size={18} />}
            onChangeText={setSearch}
            placeholder="ابحث بعنوان مساحة العمل"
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

        {projectsQuery.isLoading ? (
          <AppLoading label="جاري تحميل مساحات العمل..." size="large" />
        ) : projectsQuery.isError ? (
          <AppErrorState
            description={projectsQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void projectsQuery.refetch()}
            title="فشل تحميل مساحات العمل"
          />
        ) : projects.length === 0 ? (
          <AppEmptyState
            actionLabel={hasFilters ? undefined : "إنشاء مساحة عمل"}
            description={
              hasFilters
                ? "جرّب تعديل حالة الفلترة الحالية أو مسح البحث."
                : "أنشئ مساحة عمل لتجميع مصادر مادة أو مشروع دراسي معيّن في مكان واحد."
            }
            imageSource={hasFilters ? assets.empty.noResults : assets.empty.subjects}
            onAction={hasFilters ? undefined : () => navigation.navigate("ProjectCreate")}
            secondaryActionLabel={hasFilters ? "مسح البحث" : undefined}
            onSecondaryAction={hasFilters ? () => setSearch("") : undefined}
            title={hasFilters ? "لا توجد نتائج مطابقة" : "لا توجد مساحات عمل بعد"}
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader description={`${projects.length} مساحة عمل`} showThread={false} title="مساحاتك" />
            {projects.map((project, index) => (
              <FadeInView delay={index * 60} key={project.public_id}>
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
                        <AppText color="text.muted" variant="caption">
                          مؤرشفة
                        </AppText>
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
                      {project.source_count} مصدر
                    </AppText>
                    <AppText color="text.muted" variant="caption">
                      {project.ai_job_count} تفاعل ذكي
                    </AppText>
                  </View>
                </AppCard>
              </FadeInView>
            ))}
          </View>
        )}
      </View>
    </AppShell>
  );
};
