import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import { formatFileSize } from "../utils/sourceFormatters";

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

export const SourceUploadBox = ({ error, file, onPick }: Props) => (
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
          {file.mimeType || "نوع غير محدد"} - {formatFileSize(file.size)}
        </AppText>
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
