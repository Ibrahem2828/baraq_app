import { ui } from "../../../config/language";
import React, { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { PressableScale } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppIcon, AppLoading, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { useProjectQuery, useUpdateProjectMutation } from "../api/projectsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "ProjectEdit">;

const iconPresets = ["م", "ك", "خ", "ب", "ع"];

export const ProjectEditScreen = ({ navigation, route }: Props) => {
  const { projectId } = route.params;
  const { colors } = useAppTheme();
  const colorPresets = useMemo(
    () => [colors.brand.blue, colors.brand.green, colors.brand.red, colors.brand.purple, colors.brand.pink],
    [colors],
  );
  const projectQuery = useProjectQuery(projectId);
  const updateMutation = useUpdateProjectMutation();
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [color, setColor] = useState(colorPresets[0]);
  const [icon, setIcon] = useState(iconPresets[0]);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (projectQuery.data) {
      setTitle(projectQuery.data.title);
      setGoal(projectQuery.data.goal ?? "");
      setColor(projectQuery.data.color || colorPresets[0]);
      setIcon(projectQuery.data.icon || iconPresets[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectQuery.data]);

  const submit = async () => {
    setLocalError(null);

    if (!title.trim()) {
      setLocalError(ui("اكتب عنوانًا واضحًا لمساحة العمل."));
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: projectId,
        payload: { title: title.trim(), goal: goal.trim(), color, icon },
      });
      navigation.replace("ProjectDetails", { projectId });
    } catch {
      // Rendered from mutation error.
    }
  };

  if (projectQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل مساحة العمل...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={projectQuery.error?.message ?? ui("تعذر العثور على مساحة العمل.")}
          onAction={() => void projectQuery.refetch()}
          title={ui("تعذر تحميل مساحة العمل")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader description={ui("عدّل العنوان والهدف والشكل بدون تغيير محتوياتها.")} title={ui("تعديل مساحة العمل")} />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label={ui("عنوان مساحة العمل")} onChangeText={setTitle} required value={title} />
          <AppTextInput label={ui("الهدف (اختياري)")} multiline onChangeText={setGoal} value={goal} />
          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">{ui("اللون")}</AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {colorPresets.map((item) => {
                const isSelected = color === item;
                return (
                  <PressableScale
                    accessibilityLabel={ui("اختيار لون مساحة العمل")}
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
            <AppText variant="label" weight="medium">{ui("الأيقونة")}</AppText>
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

        {localError || updateMutation.isError ? (
          <AppErrorState compact description={localError ?? updateMutation.error?.message} title={ui("تعذر تعديل مساحة العمل")} />
        ) : null}

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="checkmark-circle-outline" size={18} />}
          loading={updateMutation.isPending}
          onPress={submit}
          title={ui("حفظ التعديل")}
        />
      </View>
    </AppShell>
  );
};
