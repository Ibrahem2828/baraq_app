import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";
import type { StudentSourceCollection } from "../types";
import { formatFileSize, formatSourceDate } from "../utils/sourceFormatters";

type Props = {
  collection: StudentSourceCollection;
  onPress: () => void;
};

export const CollectionCard = ({ collection, onPress }: Props) => {
  const { colors } = useAppTheme();
  const accent = collection.color || colors.brand.primary;

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.md }} variant="elevated">
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
        <View
          style={{
            width: 52,
            height: 52,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.lg,
            backgroundColor: withOpacity(accent, 12),
            borderColor: accent,
            borderWidth: 1,
          }}
        >
          <AppText color={accent} variant="title" weight="bold">
            {collection.icon || ui("م")}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="text.muted" name="folder-outline" size={15} />
            <AppText variant="title" weight="bold">
              {collection.name}
            </AppText>
          </View>
          {collection.description ? (
            <AppText color="text.secondary" numberOfLines={2} variant="bodySmall">
              {collection.description}
            </AppText>
          ) : null}
          {collection.subject_name ? (
            <AppText color="text.muted" variant="caption">
              {collection.subject_name}
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.muted" name="documents-outline" size={13} />
          <AppText color="text.secondary" variant="caption">
            {collection.source_count ?? 0}{" "}{ui("مصادر")}</AppText>
        </View>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.muted" name="server-outline" size={13} />
          <AppText color="text.secondary" variant="caption">
            {formatFileSize(collection.total_file_size)}
          </AppText>
        </View>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.muted" name="time-outline" size={13} />
          <AppText color="text.secondary" variant="caption">
            {formatSourceDate(collection.last_source_at ?? collection.updated_at)}
          </AppText>
        </View>
      </View>

      <AppButton
        fullWidth
        onPress={onPress}
        rightIcon={<AppIcon color="text.primary" name="chevron-back" size={16} />}
        size="sm"
        title={ui("فتح")}
        variant="secondary"
      />
    </AppCard>
  );
};
