import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppButton, AppIcon } from "../../../components/ui";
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
            leftIcon={
              !isCompleting ? <AppIcon color="text.inverse" name="checkmark-circle-outline" size={16} /> : undefined
            }
            loading={isCompleting}
            onPress={onComplete}
            size="sm"
            title={ui("إكمال")}
            variant="primary"
          />
          <AppButton
            leftIcon={
              !isSkipping ? <AppIcon color="text.primary" name="play-skip-forward-outline" size={16} /> : undefined
            }
            loading={isSkipping}
            onPress={onSkip}
            size="sm"
            title={ui("تخطي")}
            variant="secondary"
          />
        </>
      ) : (
        <AppButton
          leftIcon={
            !isReopening ? <AppIcon color="brand.primary" name="refresh-outline" size={16} /> : undefined
          }
          loading={isReopening}
          onPress={onReopen}
          size="sm"
          title={ui("إعادة فتح")}
          variant="outline"
        />
      )}
    </View>
  );
};
