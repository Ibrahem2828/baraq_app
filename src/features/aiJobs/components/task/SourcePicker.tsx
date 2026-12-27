import { ui } from "../../../../config/language";
import React from "react";
import { Pressable, View } from "react-native";

import { FormSection } from "../../../../components/forms";
import { AppCard, AppIcon, AppText } from "../../../../components/ui";
import { getDirectionalRow } from "../../../../config/rtl";
import { useAppTheme } from "../../../../hooks/useAppTheme";
import { spacing } from "../../../../theme";
import { FieldError } from "./FieldError";

type PickableSource = { id: number | string; title: string; subject_name?: string | null };

type Props = {
  hint: string;
  lockedFolderName?: string | null;
  locked: boolean;
  sources: PickableSource[];
  selected: (number | string)[];
  onToggle: (id: number | string) => void;
  error?: string;
};

export const SourcePicker = ({ error, hint, locked, lockedFolderName, onToggle, selected, sources }: Props) => {
  const { colors } = useAppTheme();

  return (
    <FormSection hint={hint} title={ui("الملفات")}>
      {locked ? (
        <AppCard variant="muted">
          <AppText weight="semiBold">{lockedFolderName ?? ui("المجلد المختار")}</AppText>
        </AppCard>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {sources.length === 0 ? (
            <AppText color="text.secondary" variant="bodySmall">{ui("لا توجد ملفات جاهزة بعد.")}</AppText>
          ) : null}
          {sources.map((item) => {
            const checked = selected.some((id) => String(id) === String(item.id));
            return (
              <Pressable
                key={String(item.id)}
                accessibilityLabel={item.title}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                onPress={() => onToggle(item.id)}
                style={{
                  minHeight: 48,
                  flexDirection: getDirectionalRow(),
                  alignItems: "center",
                  gap: spacing.md,
                  paddingVertical: spacing.sm,
                  paddingHorizontal: spacing.md,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: checked ? colors.brand.primary : colors.surface.border,
                  backgroundColor: checked ? colors.surface.muted : colors.surface.card,
                }}
              >
                <AppIcon
                  color={checked ? "brand.primary" : "text.secondary"}
                  name={checked ? "checkbox" : "square-outline"}
                  size={22}
                />
                <View style={{ flex: 1 }}>
                  <AppText weight="medium">{item.title}</AppText>
                  {item.subject_name ? (
                    <AppText color="text.secondary" variant="caption">
                      {item.subject_name}
                    </AppText>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
      <FieldError message={error} />
    </FormSection>
  );
};
