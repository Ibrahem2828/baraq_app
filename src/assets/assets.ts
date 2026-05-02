import { ImageSourcePropType } from "react-native";

export const assetNames = {
  logos: {
    primary: "logo_baraq_primary.png",
    icon: "logo_baraq_icon.png",
    wordmark: "logo_baraq_wordmark.png",
    mono: "logo_baraq_mono.png",
  },
  appIcons: {
    app1024: "app_icon_1024.png",
    adaptiveForeground: "app_icon_adaptive_foreground.png",
    adaptiveBackground: "app_icon_adaptive_background.png",
  },
  characters: {
    khotaFull: "character_khota_full.png",
    fahesFull: "character_fahes_full.png",
    kholasaFull: "character_kholasa_full.png",
    rasheedFull: "character_rasheed_full.png",
    sadaFull: "character_sada_full.png",
  },
  animations: {
    splashReveal: "splash_baraq_gems_reveal.lottie",
    gemLoader: "motion_gem_loader.lottie",
    taskCompleted: "success_task_completed.lottie",
    quizResult: "motion_quiz_result_fahes.lottie",
  },
  videos: {
    splashReveal: "splash_baraq_gems_reveal.mp4",
  },
  emptyStates: {
    todayTasks: "empty_today_tasks.png",
    quizzes: "empty_quizzes.png",
    subjects: "empty_subjects.png",
    noConnection: "empty_no_connection.png",
    apiError: "empty_api_error.png",
  },
} as const;

export type OptionalAsset = ImageSourcePropType | null;

export const assets = {
  logos: {
    primary: require("./logos/logo_baraq_primary.png"),
    icon: require("./logos/logo_baraq_icon.png"),
    wordmark: require("./logos/logo_baraq_wordmark.png"),
    mono: require("./logos/logo_baraq_mono.png"),
    light: require("./logos/logo_baraq_light.png"),
    dark: require("./logos/logo_baraq_dark.png"),
  },
  appIcons: {
    app1024: require("./icons/app_icon_1024.png"),
    adaptiveForeground: require("./icons/app_icon_adaptive_foreground.png"),
    adaptiveBackground: require("./icons/app_icon_adaptive_background.png"),
  },
  characters: {
    khota: {
      full: require("./characters/khota/character_khota_full.png"),
      happy: require("./characters/khota/character_khota_happy.png"),
      pointing: require("./characters/khota/character_khota_pointing.png"),
    },
    fahes: {
      full: require("./characters/fahes/character_fahes_full.png"),
      happy: require("./characters/fahes/character_fahes_happy.png"),
      quiz: require("./characters/fahes/character_fahes_quiz.png"),
    },
    kholasa: {
      full: require("./characters/kholasa/character_kholasa_full.png"),
      happy: require("./characters/kholasa/character_kholasa_happy.png"),
      summary: require("./characters/kholasa/character_kholasa_summary.png"),
    },
    rasheed: {
      full: require("./characters/rasheed/character_rasheed_full.png"),
      happy: require("./characters/rasheed/character_rasheed_happy.png"),
      advice: require("./characters/rasheed/character_rasheed_advice.png"),
    },
    sada: {
      full: require("./characters/sada/character_sada_full.png"),
      happy: require("./characters/sada/character_sada_happy.png"),
      help: require("./characters/sada/character_sada_help.png"),
    },
  },
  images: {
    backgrounds: {
      splashLight: require("./images/backgrounds/bg_splash_light.png"),
      onboardingGradient: require("./images/backgrounds/bg_onboarding_gradient.png"),
      homeSoftGems: require("./images/backgrounds/bg_home_soft_gems.png"),
    },
    onboarding: {
      smartPlanKhota: require("./images/onboarding/onboarding_smart_plan_khota.png"),
      quizFahes: require("./images/onboarding/onboarding_quiz_fahes.png"),
      learningCompanions: require("./images/onboarding/onboarding_learning_companions.png"),
    },
    emptyStates: {
      todayTasks: require("./images/empty-states/empty_today_tasks.png"),
      quizzes: require("./images/empty-states/empty_quizzes.png"),
      subjects: require("./images/empty-states/empty_subjects.png"),
      noConnection: require("./images/empty-states/empty_no_connection.png"),
      apiError: require("./images/empty-states/empty_api_error.png"),
    },
  },
  animations: {
    // TODO: Wire Lottie files here once they are added to src/assets/animations.
    splashReveal: null as OptionalAsset,
    gemLoader: null as OptionalAsset,
    taskCompleted: null as OptionalAsset,
    quizResult: null as OptionalAsset,
  },
  videos: {
    // TODO: Wire MP4 splash assets here once they are added to src/assets/videos.
    splashReveal: null as OptionalAsset,
  },
} as const;
