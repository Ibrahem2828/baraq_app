import React from "react";
import { View } from "react-native";

import { AppText } from "../../../components/ui";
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

const MetaRow = ({ label, value }: { label: string; value?: string | number | null }) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return (
    <View style={{ flexDirection: getDirectionalRow(), gap: spacing.xs, flexWrap: "wrap" }}>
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
    <MetaRow label="الملف" value={source.original_filename} />
    <MetaRow label="الحجم" value={formatFileSize(source.file_size)} />
    {!compact ? <MetaRow label="النوع" value={source.mime_type || source.extension} /> : null}
    <MetaRow label="المادة" value={source.subject_name} />
    <MetaRow label="تاريخ الإضافة" value={formatSourceDate(source.created_at)} />
  </View>
);
