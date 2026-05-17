import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

type Props = {
  onCreateCollection: () => void;
  onUploadSource: () => void;
};

export const LibraryQuickActions = ({ onCreateCollection, onUploadSource }: Props) => (
  <AppCard style={{ gap: spacing.md }} variant="default">
    <AppText variant="title" weight="bold">
      الخطوة التالية
    </AppText>
    <View style={{ gap: spacing.sm }}>
      <AppButton fullWidth onPress={onCreateCollection} title="إنشاء مجلد" />
      <AppButton fullWidth onPress={onUploadSource} title="رفع مصدر" variant="secondary" />
    </View>
  </AppCard>
);
