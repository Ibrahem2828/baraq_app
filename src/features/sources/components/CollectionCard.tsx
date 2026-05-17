import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing } from "../../../theme";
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
            backgroundColor: `${accent}18`,
            borderColor: accent,
            borderWidth: 1,
          }}
        >
          <AppText color={accent} variant="title" weight="bold">
            {collection.icon || "م"}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <AppText variant="title" weight="bold">
            {collection.name}
          </AppText>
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
        <AppText color="text.secondary" variant="caption">
          {collection.source_count ?? 0} مصادر
        </AppText>
        <AppText color="text.secondary" variant="caption">
          {formatFileSize(collection.total_file_size)}
        </AppText>
        <AppText color="text.secondary" variant="caption">
          {formatSourceDate(collection.last_source_at ?? collection.updated_at)}
        </AppText>
      </View>

      <AppButton fullWidth onPress={onPress} size="sm" title="فتح" variant="secondary" />
    </AppCard>
  );
};
