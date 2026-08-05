import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateSourceCollectionMutation } from "../api/sourceCollectionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionCreate">;

const colorPresets = ["#1B8EF3", "#1FA463", "#C92A35", "#7B3FF2", "#EF6AA5"];
const iconPresets = ["م", "ك", "خ", "ب", "ع"];

export const CollectionCreateScreen = ({ navigation }: Props) => {
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateSourceCollectionMutation();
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
    setLocalError(null);

    if (!name.trim()) {
      setLocalError("اكتب اسمًا واضحًا للمجلد.");
      return;
    }

    try {
      const collection = await createMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        subject: subjectId ?? undefined,
        color,
        icon,
      });
      navigation.replace("CollectionDetails", { collectionId: collection.id });
    } catch {
      // Rendered from mutation error.
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            إنشاء مجلد دراسي
          </AppText>
          <AppText color="text.secondary" variant="body">
            استخدم المجلد لتنظيم مصادر مادة أو مشروع.
          </AppText>
        </View>

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label="اسم المجلد" onChangeText={setName} placeholder="مثال: الرياضيات" required value={name} />
          <AppTextInput
            label="وصف اختياري"
            multiline
            onChangeText={setDescription}
            placeholder="ملاحظات قصيرة عن هذا المجلد"
            value={description}
          />

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              المادة اختياريًا
            </AppText>
            <AppButton
              fullWidth
              onPress={() => setSubjectId(null)}
              title={subjectId ? "إلغاء ربط المادة" : "بدون مادة"}
              variant={subjectId ? "secondary" : "primary"}
            />
            {subjects.map((item) => (
              <AppButton
                fullWidth
                key={item.id}
                onPress={() => setSubjectId(item.subject.id)}
                title={item.subject.name}
                variant={String(subjectId) === String(item.subject.id) ? "primary" : "secondary"}
              />
            ))}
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
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
              {colorPresets.map((item) => (
                <AppButton
                  key={item}
                  onPress={() => setColor(item)}
                  size="sm"
                  title={color === item ? "مختار" : "لون"}
                  variant={color === item ? "primary" : "secondary"}
                  style={{ borderColor: item }}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">
              الأيقونة
            </AppText>
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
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
            title="تعذر إنشاء المجلد"
          />
        ) : null}

        <AppButton fullWidth loading={createMutation.isPending} onPress={submit} title="إنشاء المجلد" />
      </View>
    </AppShell>
  );
};
