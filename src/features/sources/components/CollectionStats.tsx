import React from "react";
import { View } from "react-native";

import { AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { StudentSourceCollection } from "../types";
import { formatFileSize, formatSourceDate } from "../utils/sourceFormatters";

type Props = {
  collection: StudentSourceCollection;
};

const StatItem = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexBasis: "31%", flexGrow: 1, gap: spacing.xs }}>
    <AppText color="text.muted" variant="caption">
      {label}
    </AppText>
    <AppText variant="body" weight="bold">
      {value}
    </AppText>
  </View>
);

export const CollectionStats = ({ collection }: Props) => (
  <AppCard style={{ gap: spacing.md }} variant="muted">
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
      <StatItem label="عدد المصادر" value={String(collection.source_count ?? 0)} />
      <StatItem label="الحجم الكلي" value={formatFileSize(collection.total_file_size)} />
      <StatItem label="آخر تحديث" value={formatSourceDate(collection.last_source_at ?? collection.updated_at)} />
    </View>
  </AppCard>
);
