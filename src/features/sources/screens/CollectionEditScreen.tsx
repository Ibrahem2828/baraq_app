import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import {
  useSourceCollectionQuery,
  useUpdateSourceCollectionMutation,
} from "../api/sourceCollectionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionEdit">;

const colorPresets = ["#1B8EF3", "#1FA463", "#C92A35", "#7B3FF2", "#EF6AA5"];
const iconPresets = ["م", "ك", "خ", "ب", "ع"];

export const CollectionEditScreen = ({ navigation, route }: Props) => {
  const { collectionId } = route.params;
  const collectionQuery = useSourceCollectionQuery(collectionId);
  const updateMutation = useUpdateSourceCollectionMutation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(colorPresets[0]);
  const [icon, setIcon] = useState(iconPresets[0]);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (collectionQuery.data) {
      setName(collectionQuery.data.name);
      setDescription(collectionQuery.data.description ?? "");
      setColor(collectionQuery.data.color ?? colorPresets[0]);
      setIcon(collectionQuery.data.icon ?? iconPresets[0]);
    }
  }, [collectionQuery.data]);

  const submit = async () => {
    setLocalError(null);

    if (!name.trim()) {
      setLocalError("اكتب اسمًا واضحًا للمجلد.");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: collectionId,
        payload: {
          name: name.trim(),
          description: description.trim(),
          color,
          icon,
        },
      });
      navigation.replace("CollectionDetails", { collectionId });
    } catch {
      // Rendered from mutation error.
    }
  };

  if (collectionQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل المجلد..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (collectionQuery.isError || !collectionQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={collectionQuery.error?.message ?? "تعذر العثور على المجلد."}
          onAction={() => void collectionQuery.refetch()}
          title="تعذر تحميل المجلد"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            تعديل المجلد
          </AppText>
          <AppText color="text.secondary" variant="body">
            عدّل الاسم والوصف والشكل بدون تغيير المصادر داخله.
          </AppText>
        </View>

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label="اسم المجلد" onChangeText={setName} required value={name} />
          <AppTextInput label="وصف اختياري" multiline onChangeText={setDescription} value={description} />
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

        {localError || updateMutation.isError ? (
          <AppErrorState
            compact
            description={localError ?? updateMutation.error?.message}
            title="تعذر تعديل المجلد"
          />
        ) : null}

        <AppButton fullWidth loading={updateMutation.isPending} onPress={submit} title="حفظ التعديل" />
      </View>
    </AppShell>
  );
};
