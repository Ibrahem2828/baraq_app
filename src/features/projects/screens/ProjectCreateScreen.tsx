import { ui } from "../../../config/language";
import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";


import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";

import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateProjectMutation } from "../api/projectsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "ProjectCreate">;



export const ProjectCreateScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateProjectMutation();
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);


  const [localError, setLocalError] = useState<string | null>(null);

  const subjects = useMemo(() => subjectsQuery.data?.results ?? [], [subjectsQuery.data]);
  const selectedSubjectName = useMemo(
    () => subjects.find((item) => item.subject.id === subjectId)?.subject.name,
    [subjectId, subjects],
  );

  const submit = async () => {
    setLocalError(null);

    if (!title.trim()) {
      setLocalError(ui("اكتب عنوانًا واضحًا لمساحة العمل."));
      return;
    }

    try {
      const project = await createMutation.mutateAsync({
        title: title.trim(),
        goal: goal.trim() || undefined,
        subject: subjectId,
        color: colors.brand.gold,
        icon: title.trim().charAt(0),
      });
      navigation.replace("ProjectDetails", { projectId: project.public_id });
    } catch {
      // Rendered from mutation error.
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description={ui("أجب عن خطوتين سريعتين لنجهّز مساحة عملك.")}
          title={ui("مشروع دراسي جديد")}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label={ui("اسم المشروع")} onChangeText={setTitle} placeholder={ui("مثال: مراجعة الفيزياء")} required value={title} />
          <AppTextInput
            label={ui("الهدف (اختياري)")}
            multiline
            onChangeText={setGoal}
            placeholder={ui("ما الذي تريد تحقيقه بهذه المساحة؟")}
            value={goal}
          />

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">{ui("المادة اختياريًا")}</AppText>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color={subjectId ? "text.primary" : "text.inverse"} name="close-circle-outline" size={16} />}
              onPress={() => setSubjectId(null)}
              title={subjectId ? ui("إلغاء ربط المادة") : ui("بدون مادة")}
              variant={subjectId ? "secondary" : "primary"}
            />
            {subjects.map((item) => {
              const isSelected = subjectId === item.subject.id;
              return (
                <AppButton
                  fullWidth
                  key={item.id}
                  leftIcon={<AppIcon color={isSelected ? "text.inverse" : "text.secondary"} name="book-outline" size={16} />}
                  onPress={() => setSubjectId(item.subject.id)}
                  title={item.subject.name}
                  variant={isSelected ? "primary" : "secondary"}
                />
              );
            })}
            {selectedSubjectName ? (
              <AppText color="text.secondary" variant="caption">{ui("المادة المختارة:")}{" "}{selectedSubjectName}
              </AppText>
            ) : null}
          </View>

        </AppCard>

        {localError || createMutation.isError ? (
          <AppErrorState
            compact
            description={localError ?? createMutation.error?.message}
            title={ui("تعذر إنشاء المشروع")}
          />
        ) : null}

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          loading={createMutation.isPending}
          onPress={submit}
          title={ui("إنشاء المشروع")}
        />
      </View>
    </AppShell>
  );
};
