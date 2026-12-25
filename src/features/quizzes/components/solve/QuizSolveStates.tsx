import React from "react";
import { View } from "react-native";

import { assets } from "../../../../assets/assets";
import { AppShell } from "../../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../../components/ui";
import { spacing } from "../../../../theme";

/** The non-solving states of QuizSolveScreen, each a small presentational block. */

export const QuizSolveLoading = () => (
  <AppShell backgroundColor="surface.background">
    <AppLoading label="جاري تحميل المحاولة..." size="large" style={{ flex: 1 }} />
  </AppShell>
);

export const QuizSolveError = ({
  description,
  onRetry,
}: {
  description?: string;
  onRetry: () => void;
}) => (
  <AppShell backgroundColor="surface.background">
    <AppErrorState
      description={description}
      imageSource={assets.empty.apiError}
      onAction={onRetry}
      title="فشل تحميل المحاولة"
    />
  </AppShell>
);

export const QuizSolveSubmitted = ({ onOpenResult }: { onOpenResult: () => void }) => (
  <AppShell backgroundColor="surface.background">
    <AppCard style={{ gap: spacing.lg }} variant="elevated">
      <AppText variant="title" weight="bold">
        هذه المحاولة تم تسليمها بالفعل
      </AppText>
      <AppButton fullWidth onPress={onOpenResult} title="عرض النتيجة" />
    </AppCard>
  </AppShell>
);

export const QuizSolveEmpty = () => (
  <AppShell backgroundColor="surface.background">
    <AppErrorState imageSource={assets.empty.apiError} title="لا توجد أسئلة متاحة" />
  </AppShell>
);

export const QuizSolveFeedback = ({ message }: { message: string | null }) => (
  // Height is reserved so the "saved" line does not push the buttons down.
  <View style={{ minHeight: 24 }}>
    {message ? (
      <AppText color="brand.primary" variant="bodySmall">
        {message}
      </AppText>
    ) : null}
  </View>
);
