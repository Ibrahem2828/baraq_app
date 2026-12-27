import { ui, uiLocale } from "../../../config/language";
import React from "react";
import { Image, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useAuth } from "../../../hooks/useAuth";
import { navigateTo } from "../../../navigation/guardedNavigation";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useProjectsQuery } from "../../projects/api/projectsQueries";
import { HomeSkeleton, SetupPrompt } from "../components";
import { useLatestActiveAIJob } from "../hooks/useLatestActiveAIJob";
import { firstNameOf } from "../utils/homeState";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };

export const HomeScreen = ({ navigation }: Props) => {
  const { studentProfile, user } = useAuth();
  const subjects = useUserSubjectsQuery({ page_size: 1 });
  const job = useLatestActiveAIJob();
  const recent = useProjectsQuery({ status: "active", ordering: "-updated_at", page_size: 3 });
  const projects = recent.data?.results;
  const create = () => navigation.navigate("ProjectCreate");
  const row = { flexDirection: getDirectionalRow(), alignItems: "center" as const, gap: spacing.sm };

  return (
    <AppShell scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="h2" weight="bold">{ui("مرحبًا")} {firstNameOf(user?.full_name)}</AppText>
          <AppText color="text.muted">{ui("هل أنت مستعد لجلسة دراسة هادئة ومنظمة اليوم؟")}</AppText>
        </View>
        {!studentProfile?.is_setup_completed ? (
          <SetupPrompt missingSubjects={false} onPress={() => navigation.navigate("ProfileSetup")} />
        ) : subjects.data?.count === 0 && (
          <SetupPrompt missingSubjects onPress={() => navigation.navigate("SubjectsSelection")} />
        )}
        <AppCard style={{ gap: spacing.md }}>
          <View style={row}>
            <Image source={require("../../../assets/characters/kholasa/stitch.png")} style={{ width: 80, height: 88 }} resizeMode="contain" />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="title" weight="bold" color="characters.kholasa">{ui("لخّص محاضراتك مع خُلاصة")}</AppText>
              <AppText variant="bodySmall" color="text.muted">{ui("اختر مصدرًا دراسيًا للحصول على ملخّص منظّم يسهل مراجعته.")}</AppText>
            </View>
          </View>
          <AppButton title={ui("جرّب التلخيص")} variant="outline" onPress={() => navigateTo(navigation, "Kholasa")} />
        </AppCard>
        {job && <AppButton title={ui("متابعة المهمة الجارية")} onPress={() => navigation.navigate("AIJobProgress", { jobId: job.public_id })} />}
        {recent.isLoading ? <HomeSkeleton cards={2} label={ui("جارٍ تحميل المشاريع")} /> :
          recent.isError ? <AppErrorState compact title={ui("تعذر تحميل المشاريع")} onAction={() => void recent.refetch()} /> :
          projects?.length ? (
            <View style={{ gap: spacing.md }}>
              <View style={row}>
                <AppText style={{ flex: 1 }} weight="bold" variant="title">{ui("مشاريعك الأخيرة")}</AppText>
                <AppButton size="sm" title={ui("+ مشروع جديد")} onPress={create} />
              </View>
              {projects.map(project => (
                <AppCard key={project.public_id} onPress={() => navigation.navigate("ProjectDetails", { projectId: project.public_id })} style={{ gap: spacing.xs }}>
                  <AppText weight="semiBold">{project.title}</AppText>
                  <AppText color="text.muted" variant="bodySmall">{project.goal || project.source_count + " مصادر"} · {new Date(project.updated_at).toLocaleDateString(uiLocale())}</AppText>
                </AppCard>
              ))}
            </View>
          ) : (
            <AppCard style={{ gap: spacing.lg, alignItems: "center" }}>
              <AppIcon name="book-outline" color="brand.gold" size={32} />
              <AppText variant="title" weight="bold">{ui("أنشئ مشروعك الأول")}</AppText>
              <AppText align="center" color="text.muted">{ui("اجمع ملفات مادتك أو محاضراتك في مساحة واحدة، ودع شخصيات برّاق تساعدك في التلخيص والتخطيط.")}</AppText>
              <AppButton fullWidth title={ui("+ إنشاء مشروع جديد")} onPress={create} />
            </AppCard>
          )}
        <AppButton variant="ghost" title={ui("كل المشاريع والأرشيف")} onPress={() => navigation.navigate("Projects")} />
      </View>
    </AppShell>
  );
};
