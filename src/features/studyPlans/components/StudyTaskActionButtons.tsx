import React from "react";
import { View } from "react-native";

import { AppButton } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { StudyTaskStatus } from "../types";

type StudyTaskActionButtonsProps = {
  status: StudyTaskStatus;
  isCompleting?: boolean;
  isSkipping?: boolean;
  isReopening?: boolean;
  onComplete?: () => void;
  onSkip?: () => void;
  onReopen?: () => void;
};

export const StudyTaskActionButtons = ({
  isCompleting = false,
  isReopening = false,
  isSkipping = false,
  onComplete,
  onReopen,
  onSkip,
  status,
}: StudyTaskActionButtonsProps) => {
  const showReopen = status === "completed" || status === "skipped";

  return (
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
      {!showReopen ? (
        <>
          <AppButton
            loading={isCompleting}
            onPress={onComplete}
            size="sm"
            title="إكمال"
            variant="primary"
          />
          <AppButton
            loading={isSkipping}
            onPress={onSkip}
            size="sm"
            title="تخطي"
            variant="secondary"
          />
        </>
      ) : (
        <AppButton
          loading={isReopening}
          onPress={onReopen}
          size="sm"
          title="إعادة فتح"
          variant="outline"
        />
      )}
    </View>
  );
};
