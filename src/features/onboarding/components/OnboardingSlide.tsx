import React from "react";
import { ImageBackground, type ImageSourcePropType, ScrollView, View } from "react-native";

import { CharacterPlaceholder } from "../../../components/brand";
import { AppBadge, AppText } from "../../../components/ui";
import { BaraqGoldThread, BaraqLiveIcon } from "../../../design/motion";
import { radius, spacing } from "../../../theme";
import { OnboardingSlideData } from "../data/onboardingSlides";

type OnboardingSlideProps = {
  slide: OnboardingSlideData;
  width: number;
};

const toneMap: Record<OnboardingSlideData["tone"], React.ComponentProps<typeof AppBadge>["tone"]> = {
  red: "red",
  blue: "blue",
  purple: "purple",
  gold: "gold",
};

const renderHero = (slide: OnboardingSlideData) => {
  const content = (
    <CharacterPlaceholder
      characterKey={slide.characterKey}
      compact
      imageSource={slide.imageSource}
      subtitle="خطوة واضحة تساعدك على التقدم في دراستك."
      title={slide.badgeLabel}
    />
  );

  if (!slide.backgroundSource) return content;

  return (
    <ImageBackground
      imageStyle={{ borderRadius: radius["2xl"] }}
      resizeMode="cover"
      source={slide.backgroundSource as ImageSourcePropType}
      style={{ borderRadius: radius["2xl"], overflow: "hidden", padding: spacing.md }}
    >
      {content}
    </ImageBackground>
  );
};

export const OnboardingSlide = ({ slide, width }: OnboardingSlideProps) => (
  <ScrollView
    contentContainerStyle={{ gap: spacing["2xl"], paddingHorizontal: spacing.xl, paddingBottom: spacing.lg }}
    nestedScrollEnabled
    style={{ width }}
    testID="onboarding-slide-content"
  >
    <View style={{ gap: spacing.md }}>
      <AppBadge label={slide.badgeLabel} tone={toneMap[slide.tone]} />
      {renderHero(slide)}
    </View>
    <View style={{ gap: spacing.md }}>
      <BaraqLiveIcon label={slide.badgeLabel} state="idle" />
      <AppText variant="h1" weight="bold">{slide.title}</AppText>
      <BaraqGoldThread variant="title" />
      <AppText color="text.secondary" variant="body">{slide.description}</AppText>
    </View>
  </ScrollView>
);
