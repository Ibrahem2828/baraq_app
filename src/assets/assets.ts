import { ImageSourcePropType } from "react-native";

export const getAssetOrFallback = (
  asset: ImageSourcePropType | null | undefined,
  fallback: ImageSourcePropType,
): ImageSourcePropType => asset ?? fallback;

const logoPrimary = require("./logos/logo_baraq_primary.png");
const logoDark = require("./logos/logo_baraq_dark.png");
const logoLight = require("./logos/logo_baraq_light.png");
const logoMono = require("./logos/logo_baraq_mono.png");
const logoIcon = require("./logos/logo_baraq_icon.png");
const logoWordmark = require("./logos/logo_baraq_wordmark.png");

const appIcon1024 = require("./icons/app_icon_1024.png");
const appIconAdaptiveForeground = require("./icons/app_icon_adaptive_foreground.png");
const appIconAdaptiveBackground = require("./icons/app_icon_adaptive_background.png");
const appIconRound = require("./icons/app_icon_round.png");

const characterKhotaFull = require("./characters/khota/character_khota_full.png");
const characterKhotaHappy = require("./characters/khota/character_khota_happy.png");
const characterKhotaPointing = require("./characters/khota/character_khota_pointing.png");
const characterKhotaSuccess = require("./characters/khota/character_khota_success.png");
const characterKhotaThinking = require("./characters/khota/character_khota_thinking.png");

const characterFahesFull = require("./characters/fahes/character_fahes_full.png");
const characterFahesHappy = require("./characters/fahes/character_fahes_happy.png");
const characterFahesQuiz = require("./characters/fahes/character_fahes_quiz.png");
const characterFahesSuccess = require("./characters/fahes/character_fahes_success.png");
const characterFahesThinking = require("./characters/fahes/character_fahes_thinking.png");

const characterKholasaFull = require("./characters/kholasa/character_kholasa_full.png");
const characterKholasaHappy = require("./characters/kholasa/character_kholasa_happy.png");
const characterKholasaReading = require("./characters/kholasa/character_kholasa_reading.png");
const characterKholasaSummary = require("./characters/kholasa/character_kholasa_summary.png");
const characterKholasaEmpty = require("./characters/kholasa/character_kholasa_empty.png");

const characterRasheedFull = require("./characters/rasheed/character_rasheed_full.png");
const characterRasheedHappy = require("./characters/rasheed/character_rasheed_happy.png");
const characterRasheedAdvice = require("./characters/rasheed/character_rasheed_advice.png");
const characterRasheedPointing = require("./characters/rasheed/character_rasheed_pointing.png");
const characterRasheedSuccess = require("./characters/rasheed/character_rasheed_success.png");

const characterSadaFull = require("./characters/sada/character_sada_full.png");
const characterSadaHappy = require("./characters/sada/character_sada_happy.png");
const characterSadaVoice = require("./characters/sada/character_sada_voice.png");
const characterSadaHelp = require("./characters/sada/character_sada_help.png");
const characterSadaNoConnection = require("./characters/sada/character_sada_no_connection.png");

const onboardingSmartPlanKhota = require("./images/onboarding/onboarding_smart_plan_khota.png");
const onboardingQuizFahes = require("./images/onboarding/onboarding_quiz_fahes.png");
const onboardingLearningCompanions = require("./images/onboarding/onboarding_learning_companions.png");

const emptyTodayTasks = require("./images/empty-states/empty_today_tasks.png");
const emptyWeekPlan = require("./images/empty-states/empty_week_plan.png");
const emptyStudyPlans = require("./images/empty-states/empty_study_plans.png");
const emptyQuizzes = require("./images/empty-states/empty_quizzes.png");
const emptySubjects = require("./images/empty-states/empty_subjects.png");
const emptyNoConnection = require("./images/empty-states/empty_no_connection.png");
const emptyApiError = require("./images/empty-states/empty_api_error.png");
const emptyNoResults = require("./images/empty-states/empty_no_results.png");

const successTaskCompleted = require("./images/success/success_task_completed.png");
const successProfileSetup = require("./images/success/success_profile_setup.png");
const successSubjectsSelected = require("./images/success/success_subjects_selected.png");
const successQuizCompleted = require("./images/success/success_quiz_completed.png");
const successPlanCreated = require("./images/success/success_plan_created.png");

const backgroundSplashLight = require("./images/backgrounds/bg_splash_light.png");
const backgroundOnboardingGradient = require("./images/backgrounds/bg_onboarding_gradient.png");
const backgroundHomeSoftGems = require("./images/backgrounds/bg_home_soft_gems.png");
const backgroundQuizSoftBlue = require("./images/backgrounds/bg_quiz_soft_blue.png");
const backgroundResultCelebration = require("./images/backgrounds/bg_result_celebration.png");

export const assetNames = {
  logos: {
    primary: "logo_baraq_primary.png",
    dark: "logo_baraq_dark.png",
    light: "logo_baraq_light.png",
    mono: "logo_baraq_mono.png",
    icon: "logo_baraq_icon.png",
    wordmark: "logo_baraq_wordmark.png",
  },
  appIcons: {
    app1024: "app_icon_1024.png",
    adaptiveForeground: "app_icon_adaptive_foreground.png",
    adaptiveBackground: "app_icon_adaptive_background.png",
    round: "app_icon_round.png",
  },
  characters: {
    khota: {
      full: "character_khota_full.png",
      happy: "character_khota_happy.png",
      pointing: "character_khota_pointing.png",
      success: "character_khota_success.png",
      thinking: "character_khota_thinking.png",
    },
    fahes: {
      full: "character_fahes_full.png",
      happy: "character_fahes_happy.png",
      quiz: "character_fahes_quiz.png",
      success: "character_fahes_success.png",
      thinking: "character_fahes_thinking.png",
    },
    kholasa: {
      full: "character_kholasa_full.png",
      happy: "character_kholasa_happy.png",
      reading: "character_kholasa_reading.png",
      summary: "character_kholasa_summary.png",
      empty: "character_kholasa_empty.png",
    },
    rasheed: {
      full: "character_rasheed_full.png",
      happy: "character_rasheed_happy.png",
      advice: "character_rasheed_advice.png",
      pointing: "character_rasheed_pointing.png",
      success: "character_rasheed_success.png",
    },
    sada: {
      full: "character_sada_full.png",
      happy: "character_sada_happy.png",
      voice: "character_sada_voice.png",
      help: "character_sada_help.png",
      noConnection: "character_sada_no_connection.png",
    },
  },
  onboarding: {
    smartPlanKhota: "onboarding_smart_plan_khota.png",
    quizFahes: "onboarding_quiz_fahes.png",
    learningCompanions: "onboarding_learning_companions.png",
  },
  empty: {
    todayTasks: "empty_today_tasks.png",
    weekPlan: "empty_week_plan.png",
    studyPlans: "empty_study_plans.png",
    quizzes: "empty_quizzes.png",
    subjects: "empty_subjects.png",
    noConnection: "empty_no_connection.png",
    apiError: "empty_api_error.png",
    noResults: "empty_no_results.png",
  },
  success: {
    taskCompleted: "success_task_completed.png",
    profileSetup: "success_profile_setup.png",
    subjectsSelected: "success_subjects_selected.png",
    quizCompleted: "success_quiz_completed.png",
    planCreated: "success_plan_created.png",
  },
  backgrounds: {
    splashLight: "bg_splash_light.png",
    onboardingGradient: "bg_onboarding_gradient.png",
    homeSoftGems: "bg_home_soft_gems.png",
    quizSoftBlue: "bg_quiz_soft_blue.png",
    resultCelebration: "bg_result_celebration.png",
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
} as const;

export type OptionalAsset = ImageSourcePropType | null;

export const assets = {
  logos: {
    primary: logoPrimary,
    dark: logoDark,
    light: logoLight,
    mono: logoMono,
    icon: logoIcon,
    wordmark: logoWordmark,
  },
  appIcons: {
    app1024: appIcon1024,
    adaptiveForeground: appIconAdaptiveForeground,
    adaptiveBackground: appIconAdaptiveBackground,
    round: appIconRound,
  },
  characters: {
    khota: {
      full: characterKhotaFull,
      happy: characterKhotaHappy,
      pointing: characterKhotaPointing,
      success: characterKhotaSuccess,
      thinking: characterKhotaThinking,
      thumbnail: getAssetOrFallback(characterKhotaHappy, characterKhotaFull),
    },
    fahes: {
      full: characterFahesFull,
      happy: characterFahesHappy,
      quiz: characterFahesQuiz,
      success: characterFahesSuccess,
      thinking: characterFahesThinking,
      thumbnail: getAssetOrFallback(characterFahesHappy, characterFahesFull),
    },
    kholasa: {
      full: characterKholasaFull,
      happy: characterKholasaHappy,
      reading: characterKholasaReading,
      summary: characterKholasaSummary,
      empty: characterKholasaEmpty,
      thumbnail: getAssetOrFallback(characterKholasaHappy, characterKholasaFull),
    },
    rasheed: {
      full: characterRasheedFull,
      happy: characterRasheedHappy,
      advice: characterRasheedAdvice,
      pointing: characterRasheedPointing,
      success: characterRasheedSuccess,
      thumbnail: getAssetOrFallback(characterRasheedHappy, characterRasheedFull),
    },
    sada: {
      full: characterSadaFull,
      happy: characterSadaHappy,
      voice: characterSadaVoice,
      help: characterSadaHelp,
      noConnection: characterSadaNoConnection,
      thumbnail: getAssetOrFallback(characterSadaHappy, characterSadaFull),
    },
  },
  onboarding: {
    smartPlanKhota: onboardingSmartPlanKhota,
    quizFahes: onboardingQuizFahes,
    learningCompanions: onboardingLearningCompanions,
  },
  empty: {
    todayTasks: emptyTodayTasks,
    weekPlan: emptyWeekPlan,
    studyPlans: emptyStudyPlans,
    quizzes: emptyQuizzes,
    subjects: emptySubjects,
    noConnection: emptyNoConnection,
    apiError: emptyApiError,
    noResults: emptyNoResults,
  },
  success: {
    taskCompleted: successTaskCompleted,
    profileSetup: successProfileSetup,
    subjectsSelected: successSubjectsSelected,
    quizCompleted: successQuizCompleted,
    planCreated: successPlanCreated,
  },
  backgrounds: {
    splashLight: backgroundSplashLight,
    onboardingGradient: backgroundOnboardingGradient,
    homeSoftGems: backgroundHomeSoftGems,
    quizSoftBlue: backgroundQuizSoftBlue,
    resultCelebration: backgroundResultCelebration,
  },
  images: {
    backgrounds: {
      splashLight: backgroundSplashLight,
      onboardingGradient: backgroundOnboardingGradient,
      homeSoftGems: backgroundHomeSoftGems,
      quizSoftBlue: backgroundQuizSoftBlue,
      resultCelebration: backgroundResultCelebration,
    },
    onboarding: {
      smartPlanKhota: onboardingSmartPlanKhota,
      quizFahes: onboardingQuizFahes,
      learningCompanions: onboardingLearningCompanions,
    },
    emptyStates: {
      todayTasks: emptyTodayTasks,
      weekPlan: emptyWeekPlan,
      studyPlans: emptyStudyPlans,
      quizzes: emptyQuizzes,
      subjects: emptySubjects,
      noConnection: emptyNoConnection,
      apiError: emptyApiError,
      noResults: emptyNoResults,
    },
    success: {
      taskCompleted: successTaskCompleted,
      profileSetup: successProfileSetup,
      subjectsSelected: successSubjectsSelected,
      quizCompleted: successQuizCompleted,
      planCreated: successPlanCreated,
    },
  },
  animations: {
    splashReveal: null as OptionalAsset,
    gemLoader: null as OptionalAsset,
    taskCompleted: null as OptionalAsset,
    quizResult: null as OptionalAsset,
  },
  videos: {
    splashReveal: null as OptionalAsset,
  },
} as const;
