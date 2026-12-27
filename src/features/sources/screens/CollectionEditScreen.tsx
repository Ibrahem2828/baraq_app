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
import {
  useSourceCollectionQuery,
  useUpdateSourceCollectionMutation,
} from "../api/sourceCollectionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionEdit">;

const iconPresets = ["م", "ك", "خ", "ب", "ع"];

export const CollectionEditScreen = ({ navigation, route }: Props) => {
  const { collectionId } = route.params;
  const { colors } = useAppTheme();
  const colorPresets = useMemo(
    () => [colors.brand.blue, colors.brand.green, colors.brand.red, colors.brand.purple, colors.brand.pink],
    [colors],
  );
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionQuery.data]);

  const submit = async () => {
    setLocalError(null);

    if (!name.trim()) {
      setLocalError(ui("اكتب اسمًا واضحًا للمجلد."));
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
        <AppLoading label={ui("جاري تحميل المجلد...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (collectionQuery.isError || !collectionQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={collectionQuery.error?.message ?? ui("تعذر العثور على المجلد.")}
          onAction={() => void collectionQuery.refetch()}
          title={ui("تعذر تحميل المجلد")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description={ui("عدّل الاسم والوصف والشكل بدون تغيير المصادر داخله.")}
          title={ui("تعديل المجلد")}
        />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput label={ui("اسم المجلد")} onChangeText={setName} required value={name} />
          <AppTextInput label={ui("وصف اختياري")} multiline onChangeText={setDescription} value={description} />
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

        {localError || updateMutation.isError ? (
          <AppErrorState
            compact
            description={localError ?? updateMutation.error?.message}
            title={ui("تعذر تعديل المجلد")}
          />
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
