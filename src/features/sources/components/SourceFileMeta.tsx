import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppIcon, type AppIconName, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { StudentSource } from "../types";
import { formatFileSize, formatSourceDate } from "../utils/sourceFormatters";

type Props = {
  source: Pick<
    StudentSource,
    "original_filename" | "file_size" | "mime_type" | "extension" | "created_at" | "subject_name"
  >;
  compact?: boolean;
};

const MetaRow = ({
  icon,
  label,
  value,
}: {
  icon: AppIconName;
  label: string;
  value?: string | number | null;
}) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return (
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs, flexWrap: "wrap" }}>
      <AppIcon color="text.muted" name={icon} size={13} />
      <AppText color="text.muted" variant="caption">
        {label}:
      </AppText>
      <AppText color="text.secondary" variant="caption" weight="medium">
        {String(value)}
      </AppText>
    </View>
  );
};

export const SourceFileMeta = ({ compact = false, source }: Props) => (
  <View style={{ gap: compact ? spacing.xs : spacing.sm }}>
    <MetaRow icon="document-outline" label={ui("الملف")} value={source.original_filename} />
    <MetaRow icon="server-outline" label={ui("الحجم")} value={formatFileSize(source.file_size)} />
    {!compact ? (
      <MetaRow icon="pricetag-outline" label={ui("النوع")} value={source.mime_type || source.extension} />
    ) : null}
    <MetaRow icon="book-outline" label={ui("المادة")} value={source.subject_name} />
    <MetaRow icon="calendar-outline" label={ui("تاريخ الإضافة")} value={formatSourceDate(source.created_at)} />
  </View>
);
