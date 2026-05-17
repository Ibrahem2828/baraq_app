import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import {
  formatFileSize,
  getFileExtension,
  inferMimeType,
  isSupportedSourceFile,
  MAX_SOURCE_FILE_SIZE_BYTES,
} from "../utils/sourceFormatters";

export type PickedSourceFile = {
  uri: string;
  name: string;
  mimeType?: string | null;
  size?: number | null;
};

type Props = {
  file?: PickedSourceFile | null;
  error?: string | null;
  onPick: () => void;
};

export const SourceUploadBox = ({ error, file, onPick }: Props) => {
  const missingExtension = Boolean(file && !getFileExtension(file.name));
  const unsupportedType = Boolean(file && !isSupportedSourceFile(file.name, file.mimeType));
  const oversized = Boolean(
    file && typeof file.size === "number" && file.size > MAX_SOURCE_FILE_SIZE_BYTES,
  );

  return (
    <AppCard style={{ gap: spacing.md }} variant={error ? "outline" : "muted"}>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title" weight="bold">
          {file ? "الملف المختار" : "اختر مصدرًا دراسيًا"}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          PDF, TXT, Images, Word, PowerPoint, Audio - حتى 25MB.
        </AppText>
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
            <AppText color="semantic.error" variant="caption" weight="medium">
              تعذر تحديد نوع الملف. تأكد أن اسم الملف يحتوي على امتداد صحيح.
            </AppText>
          ) : null}
          {unsupportedType ? (
            <AppText color="semantic.error" variant="caption" weight="medium">
              نوع الملف غير مدعوم.
            </AppText>
          ) : null}
          {oversized ? (
            <AppText color="semantic.error" variant="caption" weight="medium">
              حجم الملف أكبر من 25MB.
            </AppText>
          ) : null}
        </View>
      ) : null}

      {error ? (
        <AppText color="semantic.error" variant="caption" weight="medium">
          {error}
        </AppText>
      ) : null}

      <AppButton
        fullWidth
        onPress={onPick}
        title={file ? "تغيير الملف" : "اختيار ملف"}
        variant={file ? "secondary" : "primary"}
      />
    </AppCard>
  );
};
