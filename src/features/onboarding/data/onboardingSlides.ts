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
  tone: "red" | "blue" | "purple" | "gold";
};

export const onboardingSlides: OnboardingSlideData[] = [
  {
    id: "smart-plan",
    title: "نظّم دراستك",
    description: "ابدأ بمهمة واضحة وخطة تناسب وقتك وأهدافك اليومية.",
    characterKey: "khota",
    badgeLabel: "خُطى | رفيق التخطيط",
    imageSource: assets.images.onboarding.smartPlanKhota,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
    tone: "red",
  },
  {
    id: "source-learning",
    title: "تعلّم من مصادرك",
    description: "ارفع ملفاتك واستخدم الشخصيات المتاحة لفهمها ومراجعتها.",
    characterKey: "fahes",
    badgeLabel: "فاحص | رفيق الاختبارات",
    imageSource: assets.images.onboarding.quizFahes,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
    tone: "blue",
  },
  {
    id: "track-progress",
    title: "تابع تقدّمك",
    description: "شاهد النتائج والاختبارات والإشعارات والحصص بوضوح.",
    characterKey: "rasheed",
    badgeLabel: "رشيد | الإرشاد والتوصيات",
    imageSource: assets.images.onboarding.learningCompanions,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
    tone: "purple",
  },
];
