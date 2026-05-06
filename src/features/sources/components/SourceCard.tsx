import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { StudentSource } from "../types";
import { SourceFileMeta } from "./SourceFileMeta";
import { SourceStatusBadge } from "./SourceStatusBadge";
import { SourceTypeBadge } from "./SourceTypeBadge";

type Props = {
  source: StudentSource;
  onPress: () => void;
};

export const SourceCard = ({ onPress, source }: Props) => (
  <AppCard onPress={onPress} style={{ gap: spacing.md }} variant="elevated">
    <View
      style={{
        flexDirection: getDirectionalRow(),
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: spacing.md,
      }}
    >
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="title" weight="bold">
          {source.title}
        </AppText>
        {source.description ? (
          <AppText color="text.secondary" numberOfLines={2} variant="bodySmall">
            {source.description}
          </AppText>
        ) : null}
      </View>

      <View style={{ gap: spacing.xs, alignItems: "flex-start" }}>
        <SourceTypeBadge type={source.source_type} />
        <SourceStatusBadge status={source.status} />
      </View>
    </View>

    <SourceFileMeta compact source={source} />

    <AppButton fullWidth onPress={onPress} size="sm" title="فتح المصدر" variant="secondary" />
  </AppCard>
);
