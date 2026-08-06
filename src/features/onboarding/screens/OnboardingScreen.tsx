import React, { useRef, useState } from "react";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, useWindowDimensions, View } from "react-native";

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
  const listRef = useRef<FlatList<(typeof onboardingSlides)[number]>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { transitionId, trigger } = useBaraqLightTransition();
  const isLastSlide = currentIndex === onboardingSlides.length - 1;

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(nextIndex);
  };

  const handleNext = () => {
    if (isLastSlide) {
      onComplete();
      return;
    }
    trigger();
    const nextIndex = currentIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setCurrentIndex(nextIndex);
  };

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <BaraqLightTransition style={{ flex: 1 }} transitionId={transitionId}>
        <View style={{ flex: 1, gap: spacing["2xl"], paddingVertical: spacing.lg }}>
          <View style={{ paddingHorizontal: spacing.xl }}>
            <BaraqLogoMark align="flex-start" size="sm" />
          </View>

          <View style={{ flex: 1, gap: spacing.xl }}>
            <FlatList
              bounces={false}
              data={onboardingSlides}
              getItemLayout={(_, index) => ({ index, length: width, offset: width * index })}
              horizontal
              initialNumToRender={3}
              keyExtractor={(item) => item.id}
              onMomentumScrollEnd={handleMomentumEnd}
              pagingEnabled
              ref={listRef}
              renderItem={({ item }) => <OnboardingSlide slide={item} width={width} />}
              showsHorizontalScrollIndicator={false}
            />

            <AppCard style={{ gap: spacing.lg, marginHorizontal: spacing.xl }} variant="elevated">
              <View style={{ alignItems: "center", flexDirection: "row", gap: spacing.sm, justifyContent: "center" }}>
                {onboardingSlides.map((slide, index) => (
                  <AppChip
                    key={slide.id}
                    label={String(index + 1)}
                    onPress={() => {
                      trigger();
                      listRef.current?.scrollToIndex({ index, animated: true });
                      setCurrentIndex(index);
                    }}
                    selected={index === currentIndex}
                  />
                ))}
              </View>

              <View style={{ gap: spacing.md }}>
                <AppButton fullWidth onPress={handleNext} title={isLastSlide ? "ابدأ الآن" : "التالي"} />
                {!isLastSlide ? <AppButton fullWidth onPress={onComplete} title="تخطي" variant="ghost" /> : null}
              </View>
            </AppCard>
          </View>
        </View>
      </BaraqLightTransition>
    </AppScreen>
  );
};