import React from "react";
import { View } from "react-native";

import { AppButton } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { spacing } from "../../../theme";

type Props = {
  kholasa: boolean;
  khota: boolean;
  fahes: boolean;
  onSummary: () => void;
  onPlan: () => void;
  onQuiz: () => void;
  onUpload: () => void;
  onLibrary: () => void;
};

export const QuickStart = ({
  fahes,
  khota,
  kholasa,
  onLibrary,
  onPlan,
  onQuiz,
  onSummary,
  onUpload,
}: Props) => (
  <View style={{ gap: spacing.md }}>
    <BaraqSectionHeader showThread={false} title="ابدأ شيئًا جديدًا" />
    <View style={{ gap: spacing.sm }}>
      {kholasa ? <AppButton fullWidth onPress={onSummary} title="ملخّص جديد" /> : null}
      {khota ? (
        <AppButton
          fullWidth
          onPress={onPlan}
          title="خطة جديدة"
          variant={kholasa ? "secondary" : "primary"}
        />
      ) : null}
      {fahes ? <AppButton fullWidth onPress={onQuiz} title="اختبار جديد" variant="secondary" /> : null}
      <AppButton fullWidth onPress={onUpload} title="رفع ملف" variant="secondary" />
      <AppButton fullWidth onPress={onLibrary} title="مكتبتي" variant="ghost" />
    </View>
  </View>
);
