import { ui } from "../../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppButton, AppIcon } from "../../../../components/ui";
import { getDirectionalRow } from "../../../../config/rtl";
import { spacing } from "../../../../theme";

type Props = {
  index: number;
  total: number;
  saving: boolean;
  submitting: boolean;
  abandoning: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  onAbandon: () => void;
};

export const QuizSolveActions = ({
  abandoning,
  index,
  onAbandon,
  onNext,
  onPrevious,
  onSubmit,
  saving,
  submitting,
  total,
}: Props) => (
  <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
    <AppButton
      disabled={index === 0}
      leftIcon={<AppIcon color="text.secondary" name="chevron-forward" size={16} />}
      onPress={onPrevious}
      size="sm"
      title={ui("السابق")}
      variant="secondary"
    />
    {index < total - 1 ? (
      <AppButton
        loading={saving}
        onPress={onNext}
        rightIcon={<AppIcon color="text.inverse" name="chevron-back" size={16} />}
        size="sm"
        title={ui("التالي")}
      />
    ) : (
      <AppButton
        loading={submitting}
        onPress={onSubmit}
        rightIcon={<AppIcon color="text.inverse" name="checkmark-circle-outline" size={16} />}
        size="sm"
        title={ui("تسليم")}
      />
    )}
    <AppButton
      loading={abandoning}
      onPress={onAbandon}
      size="sm"
      title={ui("ترك المحاولة")}
      variant="ghost"
    />
  </View>
);
