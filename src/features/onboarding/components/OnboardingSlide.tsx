import React from "react";
import { ImageBackground, ImageSourcePropType, View } from "react-native";

import { CharacterPlaceholder } from "../../../components/brand";
import { AppBadge, AppText } from "../../../components/ui";
import { colors, radius, spacing } from "../../../theme";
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
      subtitle="واجهة تمهيدية بدون أي منطق API في هذه المرحلة"
      title={slide.badgeLabel}
    />
  );

  if (!slide.backgroundSource) {
    return content;
  }

  return (
    <ImageBackground
      resizeMode="cover"
      source={slide.backgroundSource as ImageSourcePropType}
      style={{
        overflow: "hidden",
        borderRadius: radius["2xl"],
        padding: spacing.md,
      }}
      imageStyle={{ borderRadius: radius["2xl"] }}
    >
      {content}
    </ImageBackground>
  );
};

export const OnboardingSlide = ({ slide, width }: OnboardingSlideProps) => (
  <View
    style={{
      width,
      paddingHorizontal: spacing.xl,
      gap: spacing["2xl"],
    }}
  >
    <View style={{ gap: spacing.md }}>
      <AppBadge label={slide.badgeLabel} tone={toneMap[slide.tone]} />
      {renderHero(slide)}
    </View>

    <View style={{ gap: spacing.md }}>
      <AppText variant="h1" weight="bold">
        {slide.title}
      </AppText>
      <AppText color="text.secondary" variant="body">
        {slide.description}
      </AppText>
      <AppText color={colors.neutral.gray500} variant="caption">
        بناء الواجهات هنا محلي فقط ومهيأ للربط الحقيقي في المرحلة التالية.
      </AppText>
    </View>
  </View>
);
