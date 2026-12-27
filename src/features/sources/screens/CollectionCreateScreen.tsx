import { ui } from "../../../config/language";
import React, { useMemo, useRef, useState } from "react";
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
import { useEnsureProjectMutation } from "../../projects/api/projectsQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useCreateSourceCollectionMutation } from "../api/sourceCollectionsQueries";
import { positive } from "../../conversation/content";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionCreate">;

const iconPresets = ["م", "ك", "خ", "ب", "ع"];

export const CollectionCreateScreen = ({ navigation, route }: Props) => {
  const { colors } = useAppTheme();
  const colorPresets = useMemo(
    () => [colors.brand.blue, colors.brand.green, colors.brand.red, colors.brand.purple, colors.brand.pink],
    [colors],
  );
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateSourceCollectionMutation();
  const ensureProject = useEnsureProjectMutation();
  const saving = useRef(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState<number | string | null>(null);
  const [color, setColor] = useState(colorPresets[0]);
  const [icon, setIcon] = useState(iconPresets[0]);
  const [localError, setLocalError] = useState<string | null>(null);

  const subjects = useMemo(() => subjectsQuery.data?.results ?? [], [subjectsQuery.data]);
  const selectedSubjectName = useMemo(
    () => subjects.find((item) => String(item.subject.id) === String(subjectId))?.subject.name,
    [subjectId, subjects],
  );

  const submit = async () => {
    if (saving.current) return;
    setLocalError(null);

    if (!name.trim()) {
      setLocalError(ui("اكتب اسمًا واضحًا للمجلد."));
      return;
    }

    const generation = getSessionGeneration();
    saving.current = true;
    try {
      // The backend needs a project for every folder; find or create the student's project for this subject.
      const projectId = route?.params?.projectId ?? (await ensureProject.mutateAsync({
        id: subjectId === null ? null : Number(subjectId),
        name: selectedSubjectName,
      })).project.public_id;
      const collection = await createMutation.mutateAsync({
        name: name.trim(),
        project: projectId,
        description: description.trim() || undefined,
        subject: subjectId ?? undefined,
        color,
        icon,
      });
      if (getSessionGeneration() !== generation || !navigation.isFocused()) return;
      if (!positive(collection?.id)) {
        setLocalError(ui("تحقّق من المكتبة قبل تكرار الطلب."));
        return;
      }
      navigation.replace("CollectionDetails", { collectionId: collection.id });
    } catch {
      // Rendered from mutation error.
    } finally {
      saving.current = false;
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description={ui("استخدم المجلد لتنظيم مصادر مادة أو مشروع.")}
          title={ui("إنشاء مجلد دراسي")}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label={ui("اسم المجلد")} onChangeText={setName} placeholder={ui("مثال: الرياضيات")} required value={name} />
          <AppTextInput
            label={ui("وصف اختياري")}
            multiline
            onChangeText={setDescription}
            placeholder={ui("ملاحظات قصيرة عن هذا المجلد")}
            value={description}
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
              const isSelected = String(subjectId) === String(item.subject.id);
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

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">{ui("اللون")}</AppText>
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
              {colorPresets.map((item) => {
                const isSelected = color === item;
                return (
                  <PressableScale
                    accessibilityLabel={ui("اختيار لون المجلد")}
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

        {localError || ensureProject.isError || createMutation.isError ? (
          <AppErrorState
            compact
            description={localError ?? ensureProject.error?.message ?? createMutation.error?.message}
            title={ui("تعذر إنشاء المجلد")}
          />
        ) : null}

        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
          loading={ensureProject.isPending || createMutation.isPending}
          onPress={submit}
          title={ui("إنشاء المجلد")}
        />
      </View>
    </AppShell>
  );
};
