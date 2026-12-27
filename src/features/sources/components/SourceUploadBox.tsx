import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";
import {
  formatFileSize,
  getFileExtension,
  getSourceTypeFromFile,
  inferMimeType,
  isSupportedSourceFile,
  MAX_SOURCE_FILE_SIZE_BYTES,
} from "../utils/sourceFormatters";
import { getSourceTypeVisual } from "./SourceTypeBadge";

export type PickedSourceFile = {
  uri: string;
  name: string;
  mimeType?: string | null;
  size?: number | null;
};

type Props = {
  limitBytes?: number;
  file?: PickedSourceFile | null;
  error?: string | null;
  onPick: () => void;
};

export const SourceUploadBox = ({ error, file, onPick, limitBytes = MAX_SOURCE_FILE_SIZE_BYTES }: Props) => {
  const { resolveColor } = useAppTheme();
  const missingExtension = Boolean(file && !getFileExtension(file.name));
  const unsupportedType = Boolean(file && !isSupportedSourceFile(file.name, file.mimeType));
  const oversized = Boolean(
    file && typeof file.size === "number" && file.size > limitBytes,
  );
  const hasError = Boolean(error || missingExtension || unsupportedType || oversized);
  const visual = file ? getSourceTypeVisual(getSourceTypeFromFile(file.name)) : null;
  const accentColor = resolveColor(visual?.color ?? "brand.primary");

  return (
    <AppCard
      style={hasError ? { borderColor: resolveColor("semantic.error"), borderWidth: 1.5 } : undefined}
      variant={hasError ? "outline" : "muted"}
    >
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
          <View
            style={{
              width: 48,
              height: 48,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.lg,
              backgroundColor: withOpacity(accentColor, 14),
            }}
          >
            <AppIcon color={visual?.color ?? "brand.primary"} name={visual?.icon ?? "cloud-upload-outline"} size={22} />
          </View>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="title" weight="bold">
              {file ? ui("الملف المختار") : ui("اختر مصدرًا دراسيًا")}
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              PDF · TXT · DOCX · PPTX · MP3 · M4A · WAV · {formatFileSize(limitBytes)}
            </AppText>
          </View>
        </View>

        {file ? (
          <View style={{ gap: spacing.xs }}>
            <AppText variant="body" weight="semiBold">
              {file.name}
            </AppText>
            <AppText color="text.secondary" variant="caption">
              {inferMimeType(file.name, file.mimeType)} - {formatFileSize(file.size)}
            </AppText>
            {missingExtension ? (
              <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
                <AppIcon color="semantic.error" name="alert-circle-outline" size={14} />
                <AppText color="semantic.error" variant="caption" weight="medium">
                  {ui("تعذر تحديد نوع الملف. تأكد أن اسم الملف يحتوي على امتداد صحيح.")}
                </AppText>
              </View>
            ) : null}
            {unsupportedType ? (
              <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
                <AppIcon color="semantic.error" name="alert-circle-outline" size={14} />
                <AppText color="semantic.error" variant="caption" weight="medium">
                  {ui("نوع الملف غير مدعوم.")}
                </AppText>
              </View>
            ) : null}
            {oversized ? (
              <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
                <AppIcon color="semantic.error" name="alert-circle-outline" size={14} />
                <AppText color="semantic.error" variant="caption" weight="medium">
                  {ui("حجم الملف أكبر من")} {formatFileSize(limitBytes)}.
                </AppText>
              </View>
            ) : null}
          </View>
        ) : null}

        {error ? (
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="semantic.error" name="alert-circle-outline" size={14} />
            <AppText color="semantic.error" variant="caption" weight="medium">
              {ui(error)}
            </AppText>
          </View>
        ) : null}

        <AppButton
          fullWidth
          leftIcon={
            <AppIcon
              color={file ? "text.primary" : "text.inverse"}
              name={file ? "swap-horizontal-outline" : "cloud-upload-outline"}
              size={16}
            />
          }
          onPress={onPick}
          title={file ? ui("تغيير الملف") : ui("اختيار ملف")}
          variant={file ? "secondary" : "primary"}
        />
      </View>
    </AppCard>
  );
};
