import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppCard, AppIcon, type AppIconName, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { StudentSourceCollection } from "../types";
import { formatFileSize, formatSourceDate } from "../utils/sourceFormatters";

type Props = {
  collection: StudentSourceCollection;
};

const StatItem = ({ icon, label, value }: { icon: AppIconName; label: string; value: string }) => (
  <View style={{ flexBasis: "31%", flexGrow: 1, gap: spacing.xs }}>
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
      <AppIcon color="text.muted" name={icon} size={13} />
      <AppText color="text.muted" variant="caption">
        {label}
      </AppText>
    </View>
    <AppText variant="body" weight="bold">
      {value}
    </AppText>
  </View>
);

export const CollectionStats = ({ collection }: Props) => (
  <AppCard style={{ gap: spacing.md }} variant="muted">
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.md }}>
      <StatItem icon="documents-outline" label={ui("عدد المصادر")} value={String(collection.source_count ?? 0)} />
      <StatItem icon="server-outline" label={ui("الحجم الكلي")} value={formatFileSize(collection.total_file_size)} />
      <StatItem
        icon="time-outline"
        label={ui("آخر تحديث")}
        value={formatSourceDate(collection.last_source_at ?? collection.updated_at)}
      />
    </View>
  </AppCard>
);
