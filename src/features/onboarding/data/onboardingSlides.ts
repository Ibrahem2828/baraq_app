import { ImageSourcePropType } from "react-native";

import { assets } from "../../../assets/assets";
import { CharacterKey } from "../../../config/constants";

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
    title: "نظّم دراستك بذكاء",
    description: "حوّل وقتك الدراسي إلى خطة واضحة تناسب يومك وأهدافك.",
    characterKey: "khota",
    badgeLabel: "خُطى | رفيق التخطيط",
    imageSource: assets.images.onboarding.smartPlanKhota,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
    tone: "red",
  },
  {
    id: "quick-quizzes",
    title: "اختبر فهمك بسرعة",
    description: "أنشئ اختبارات قصيرة وتابع نتيجتك وتوصياتك بعد كل محاولة.",
    characterKey: "fahes",
    badgeLabel: "فاحص | رفيق الاختبارات",
    imageSource: assets.images.onboarding.quizFahes,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
    tone: "blue",
  },
  {
    id: "companions",
    title: "تعلّم مع رفقاء برّاق",
    description: "كل رفيق يساعدك في خطوة مختلفة: التخطيط، الاختبار، المراجعة، والإرشاد.",
    characterKey: "rasheed",
    badgeLabel: "رفقاء برّاق",
    imageSource: assets.images.onboarding.learningCompanions,
    backgroundSource: assets.images.backgrounds.onboardingGradient,
    tone: "purple",
  },
];
