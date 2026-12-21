import React from "react";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppButton, AppEmptyState, AppErrorState, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { spacing } from "../../../theme";
import { HomeSkeleton } from "./HomeSkeleton";
import { SectionCard } from "./SectionCard";

type Props = {
  isLoading: boolean;
  error: { message: string } | null;
  advice?: { title: string; nextAction?: string | null };
  onRetry: () => void;
  onOpen: () => void;
};

export const AdviceSection = ({ advice, error, isLoading, onOpen, onRetry }: Props) => (
  <View style={{ gap: spacing.md }}>
    <BaraqSectionHeader showThread={false} title="نصيحة رشيد" />
    {isLoading ? (
      <HomeSkeleton cards={1} label="جاري تحميل النصائح..." />
    ) : error ? (
      <AppErrorState
        compact
        description={error.message}
        imageSource={assets.empty.apiError}
        onAction={onRetry}
        title="تعذر تحميل النصائح"
      />
    ) : advice ? (
      <SectionCard>
        <AppText variant="title" weight="semiBold">
          {advice.title}
        </AppText>
        {advice.nextAction ? (
          <AppText color="text.secondary" variant="bodySmall">
            {advice.nextAction}
          </AppText>
        ) : null}
        <AppButton fullWidth onPress={onOpen} size="sm" title="التفاصيل" variant="secondary" />
      </SectionCard>
    ) : (
      <AppEmptyState
        compact
        description="سأعطيك نصائح بعد أول اختبار تحلّه."
        imageSource={assets.characters.rasheed.advice}
        title="لا نصائح بعد"
      />
    )}
  </View>
);
