import { ui, uiLocale } from "../../../config/language";
import React from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { FadeInView } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppEmptyState, AppErrorState, AppIcon, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import {
  useArchiveProjectMutation,
  useDeleteProjectMutation,
  useProjectActivityQuery,
  useProjectQuery,
  useRestoreProjectMutation,
} from "../api/projectsQueries";
import { WorkspaceTools } from "../components/WorkspaceTools";
import type { ProjectActivity } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "ProjectDetails">;

const activityLabels: Record<string, string> = {
  "project.created": "تم إنشاء مساحة العمل",
  "project.updated": "تم تعديل مساحة العمل",
  "project.archived": "تمت أرشفة مساحة العمل",
  "project.restored": "تمت استعادة مساحة العمل",
  "project.deleted": "تم حذف مساحة العمل",
};

const asActivityList = (
  data: ReturnType<typeof useProjectActivityQuery>["data"],
): ProjectActivity[] => {
  if (!data) return [];
  return Array.isArray(data) ? data : data.results;
};

export const ProjectDetailsScreen = ({ navigation, route }: Props) => {
  const { projectId } = route.params;
  const projectQuery = useProjectQuery(projectId);
  const activityQuery = useProjectActivityQuery(projectId);
  const archiveMutation = useArchiveProjectMutation();
  const restoreMutation = useRestoreProjectMutation();
  const deleteMutation = useDeleteProjectMutation();

  const project = projectQuery.data;
  const activities = asActivityList(activityQuery.data);

  const confirmDelete = () => {
    Alert.alert(
      ui("هل تريد حذف مساحة العمل هذه؟"),
      ui("لن يؤثر هذا على المصادر والخطط نفسها، فقط على تجميعها ضمن هذه المساحة."),
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(projectId);
              navigation.replace("Projects");
            } catch {
              // Rendered below.
            }
          },
        },
      ],
    );
  };

  if (projectQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل مساحة العمل...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (projectQuery.isError || !project) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={projectQuery.error?.message ?? ui("تعذر العثور على مساحة العمل.")}
          imageSource={assets.empty.apiError}
          onAction={() => void projectQuery.refetch()}
          title={ui("تعذر تحميل مساحة العمل")}
        />
      </AppShell>
    );
  }

  const isArchived = project.status === "archived";

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.md, borderStartWidth: 4, borderStartColor: project.color || undefined }} variant="elevated">
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="text.muted" name="briefcase-outline" size={18} />
              <AppText variant="h2" weight="bold">
                {project.title}
              </AppText>
            </View>
            {project.goal ? (
              <AppText color="text.secondary" variant="body">
                {project.goal}
              </AppText>
            ) : null}
            {isArchived ? (
              <AppText color="text.muted" variant="caption">{ui("هذه المساحة مؤرشفة حالياً")}</AppText>
            ) : null}
          </View>
        </AppCard>

        {!isArchived && <WorkspaceTools navigation={navigation} project={project} />}
        <View style={{ flexDirection: getDirectionalRow(), gap: spacing.md }}>
          <AppCard style={{ flex: 1, alignItems: "center", gap: 2 }} variant="default">
            <AppText variant="h3" weight="bold">
              {project.source_count}
            </AppText>
            <AppText color="text.muted" variant="caption">{ui("مصدر")}</AppText>
          </AppCard>
          <AppCard style={{ flex: 1, alignItems: "center", gap: 2 }} variant="default">
            <AppText variant="h3" weight="bold">
              {project.ai_job_count}
            </AppText>
            <AppText color="text.muted" variant="caption">{ui("تفاعل ذكي")}</AppText>
          </AppCard>
        </View>

        <View style={{ gap: spacing.sm }}>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="cloud-upload-outline" size={16} />}
            disabled={isArchived}
            onPress={() => navigation.navigate("SourceUpload", { projectId })}
            title={ui("رفع مصدر")}
          />
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <AppButton
                fullWidth
                leftIcon={<AppIcon color="brand.primary" name="create-outline" size={16} />}
                onPress={() => navigation.navigate("ProjectEdit", { projectId })}
                title={ui("تعديل")}
                variant="ghost"
              />
            </View>
            <View style={{ flex: 1 }}>
              {isArchived ? (
                <AppButton
                  fullWidth
                  leftIcon={<AppIcon color="text.inverse" name="refresh-outline" size={16} />}
                  loading={restoreMutation.isPending}
                  onPress={() => void restoreMutation.mutateAsync(projectId)}
                  title={ui("استعادة")}
                  variant="secondary"
                />
              ) : (
                <AppButton
                  fullWidth
                  leftIcon={<AppIcon color="text.primary" name="archive-outline" size={16} />}
                  loading={archiveMutation.isPending}
                  onPress={() => void archiveMutation.mutateAsync(projectId)}
                  title={ui("أرشفة")}
                  variant="secondary"
                />
              )}
            </View>
          </View>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="trash-outline" size={16} />}
            loading={deleteMutation.isPending}
            onPress={confirmDelete}
            title={ui("حذف مساحة العمل")}
            variant="danger"
          />
        </View>

        {archiveMutation.isError || restoreMutation.isError || deleteMutation.isError ? (
          <AppErrorState
            compact
            description={
              archiveMutation.error?.message ?? restoreMutation.error?.message ?? deleteMutation.error?.message
            }
            title={ui("تعذر تنفيذ العملية")}
          />
        ) : null}

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader showThread={false} title={ui("سجل النشاط")} />
          {activityQuery.isLoading ? (
            <View style={{ gap: spacing.sm }}>
              <BaraqSkeleton height={56} style={{ borderRadius: radius.lg }} />
              <BaraqSkeleton height={56} style={{ borderRadius: radius.lg }} />
            </View>
          ) : activityQuery.isError ? (
            <AppErrorState
              compact
              description={activityQuery.error.message}
              onAction={() => void activityQuery.refetch()}
              title={ui("تعذر تحميل سجل النشاط")}
            />
          ) : activities.length === 0 ? (
            <AppEmptyState compact description={ui("لم يُسجَّل أي نشاط بعد على هذه المساحة.")} title={ui("لا يوجد نشاط")} />
          ) : (
            activities.map((activity, index) => (
              <FadeInView delay={index * 40} key={activity.id}>
                <AppCard style={{ gap: 2 }} variant="default">
                  <AppText variant="bodySmall" weight="medium">
                    {ui(activityLabels[activity.event_type] ?? activity.event_type)}
                  </AppText>
                  <AppText color="text.muted" variant="caption">
                    {new Date(activity.created_at).toLocaleString(uiLocale())}
                    {activity.actor_name ? ` · ${activity.actor_name}` : ""}
                  </AppText>
                </AppCard>
              </FadeInView>
            ))
          )}
        </View>
      </View>
    </AppShell>
  );
};
