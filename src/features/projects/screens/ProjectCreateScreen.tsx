import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { PressableScale } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateProjectMutation } from "../api/projectsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "ProjectCreate">;

const iconPresets = ["م", "ك", "خ", "ب", "ع"];

export const ProjectCreateScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const colorPresets = useMemo(
    () => [colors.brand.blue, colors.brand.green, colors.brand.red, colors.brand.purple, colors.brand.pink],
    [colors],
  );
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateProjectMutation();
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [color, setColor] = useState(colorPresets[0]);
  const [icon, setIcon] = useState(iconPresets[0]);
  const [localError, setLocalError] = useState<string | null>(null);

  const subjects = useMemo(() => subjectsQuery.data?.results ?? [], [subjectsQuery.data]);
  const selectedSubjectName = useMemo(
    () => subjects.find((item) => item.subject.id === subjectId)?.subject.name,
    [subjectId, subjects],
  );

  const submit = async () => {
    setLocalError(null);

    if (!title.trim()) {
      setLocalError("اكتب عنوانًا واضحًا لمساحة العمل.");
      return;
    }

    try {
      const project = await createMutation.mutateAsync({
        title: title.trim(),
        goal: goal.trim() || undefined,
        subject: subjectId,
        color,
        icon,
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
          description="اجمع مصادر مادة أو مشروع دراسي وخططه واختباراته تحت مساحة عمل واحدة."
          title="مساحة عمل جديدة"
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label="عنوان مساحة العمل" onChangeText={setTitle} placeholder="مثال: مراجعة الفيزياء" required value={title} />
          <AppTextInput
            label="الهدف (اختياري)"
            multiline
            onChangeText={setGoal}
            placeholder="ما الذي تريد تحقيقه بهذه المساحة؟"
            value={goal}
          />

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              المادة اختياريًا
            </AppText>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color={subjectId ? "text.primary" : "text.inverse"} name="close-circle-outline" size={16} />}
              onPress={() => setSubjectId(null)}
              title={subjectId ? "إلغاء ربط المادة" : "بدون مادة"}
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
              <AppText color="text.secondary" variant="caption">
                المادة المختارة: {selectedSubjectName}
              </AppText>
            ) : null}
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              اللون
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {colorPresets.map((item) => {
                const isSelected = color === item;
                return (
                  <PressableScale
                    accessibilityLabel="اختيار لون مساحة العمل"
                    accessibilityRole="button"
                    key={item}
                    onPress={() => setColor(item)}
                  >
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: radius.full,
                        backgroundColor: item,
                        borderWidth: isSelected ? 3 : 1,
                        borderColor: isSelected ? colors.text.primary : colors.surface.border,
                      }}
                    >
                      {isSelected ? <AppIcon color="text.inverse" name="checkmark" size={18} /> : null}
                    </View>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              الأيقونة
            </AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {iconPresets.map((item) => (
                <AppButton
                  key={item}
                  onPress={() => setIcon(item)}
                  size="sm"
                  title={item}
                  variant={icon === item ? "primary" : "secondary"}
                />
              ))}
            </View>
          </View>
        </AppCard>

        {localError || createMutation.isError ? (
          <AppErrorState
            compact
            description={localError ?? createMutation.error?.message}
            title="تعذر إنشاء مساحة العمل"
          />
        ) : null}

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          loading={createMutation.isPending}
          onPress={submit}
          title="إنشاء مساحة العمل"
        />
      </View>
    </AppShell>
  );
};
