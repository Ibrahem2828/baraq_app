import { type ImageSourcePropType } from "react-native";

import { assets } from "../../../assets/assets";
import { type CharacterKey } from "../../../config/constants";

export type OnboardingSlideData = {
  id: string;
  title: string;
  description: string;
  characterKey: CharacterKey;
  badgeLabel: string;
  imageSource?: ImageSourcePropType | null;
  backgroundSource?: ImageSourcePropType | null;
};

export const onboardingSlides: OnboardingSlideData[] = [
  {
    id: "smart-plan",
    title: "نظّم دراستك",
    description: "ابدأ بمهمة واضحة وخطة تناسب وقتك وأهدافك اليومية مع خُطى.",
    characterKey: "khota",
    badgeLabel: "خُطى | رفيق التخطيط",
    imageSource: assets.images.onboarding.smartPlanKhota,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
  },
  {
    id: "source-learning",
    title: "لخّص وراجع من مصادرك",
    description: "ارفع ملفاتك واطلب من خلاصة ملخّصًا وبطاقات مراجعة تناسب وقتك.",
    characterKey: "kholasa",
    badgeLabel: "خلاصة | رفيقة التلخيص والمراجعة",
    imageSource: assets.images.onboarding.learningCompanions,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
  },
];
