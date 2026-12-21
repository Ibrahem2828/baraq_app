import React, { useRef, useState } from "react";
import { useWindowDimensions, View } from "react-native";

import { BaraqLogoMark } from "../../../components/brand";
import { AppButton, AppCard, AppChip, AppScreen } from "../../../components/ui";
import { BaraqLightTransition, useBaraqLightTransition } from "../../../design";
import { spacing } from "../../../theme";
import { OnboardingSlide } from "../components/OnboardingSlide";
import { onboardingSlides } from "../data/onboardingSlides";

type OnboardingScreenProps = {
  onComplete: () => void;
};

export const OnboardingScreen = ({ onComplete }: OnboardingScreenProps) => {
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const { transitionId, trigger } = useBaraqLightTransition();
  const lastIndex = onboardingSlides.length - 1;
  const safeIndex = Math.min(Math.max(currentIndex, 0), lastIndex);
  const isLastSlide = safeIndex === lastIndex;
  const slide = onboardingSlides[safeIndex];

  const completed = useRef(false);
  const finish = () => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  };

  // Render the active slide directly instead of a paged horizontal FlatList: in RTL the
  // viewability indices and scroll offsets are reversed, which desynchronised the step chips and
  // the primary button from the visible slide. Step chips and the primary button are the navigation.
  const handleNext = () => {
    if (isLastSlide) {
      finish();
      return;
    }
    trigger();
    setCurrentIndex(safeIndex + 1);
  };

  const goTo = (index: number) => {
    if (index === safeIndex) return;
    trigger();
    setCurrentIndex(index);
  };

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <BaraqLightTransition style={{ flex: 1 }} transitionId={transitionId}>
        <View style={{ flex: 1, gap: spacing["2xl"], paddingVertical: spacing.lg }}>
          <View style={{ paddingHorizontal: spacing.xl }}>
            <BaraqLogoMark align="flex-start" size="sm" />
          </View>

          <View style={{ flex: 1, gap: spacing.xl }}>
            <OnboardingSlide key={slide.id} slide={slide} width={width} />

            <AppCard style={{ gap: spacing.lg, marginHorizontal: spacing.xl }} variant="elevated">
              <View style={{ alignItems: "center", flexDirection: "row", gap: spacing.sm, justifyContent: "center" }}>
                {onboardingSlides.map((item, index) => (
                  <AppChip
                    key={item.id}
                    label={String(index + 1)}
                    onPress={() => goTo(index)}
                    selected={index === safeIndex}
                  />
                ))}
              </View>

              <View style={{ gap: spacing.md }}>
                <AppButton
                  testID="welcome-next"
                  accessibilityHint={`الخطوة ${safeIndex + 1} من ${onboardingSlides.length}`}
                  fullWidth
                  onPress={handleNext}
                  title={isLastSlide ? "ابدأ الآن" : "التالي"}
                />
                {!isLastSlide ? (
                  <AppButton testID="welcome-skip" fullWidth onPress={finish} title="تخطي" variant="ghost" />
                ) : null}
              </View>
            </AppCard>
          </View>
        </View>
      </BaraqLightTransition>
    </AppScreen>
  );
};
