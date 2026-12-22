export const assets = {
  logos: {
    primary: require("./logos/logo_baraq_primary.webp"),
    icon: require("./logos/logo_baraq_icon.webp"),
    wordmark: require("./logos/logo_baraq_wordmark.webp"),
    dark: require("./logos/logo_baraq_dark.webp"),
  },
  backgrounds: {
    splashLight: require("./images/backgrounds/bg_splash_light.png"),
    homeSoftGems: require("./images/backgrounds/bg_home_soft_gems.webp"),
    resultCelebration: require("./images/backgrounds/bg_result_celebration.webp"),
  },
  images: {
    backgrounds: {
      splashLight: require("./images/backgrounds/bg_splash_light.png"),
      homeSoftGems: require("./images/backgrounds/bg_home_soft_gems.webp"),
      onboardingGradient: require("./images/backgrounds/bg_onboarding_gradient.webp"),
      resultCelebration: require("./images/backgrounds/bg_result_celebration.webp"),
    },
    onboarding: {
      learningCompanions: require("./images/onboarding/onboarding_learning_companions.webp"),
      quizFahes: require("./images/onboarding/onboarding_quiz_fahes.webp"),
      smartPlanKhota: require("./images/onboarding/onboarding_smart_plan_khota.webp"),
    },
  },
  characters: {
    khota: {
      full: require("./characters/khota/character_khota_full.webp"),
      happy: require("./characters/khota/character_khota_happy.webp"),
      pointing: require("./characters/khota/character_khota_pointing.webp"),
      success: require("./characters/khota/character_khota_success.webp"),
      thinking: require("./characters/khota/character_khota_thinking.webp"),
      thumbnail: require("./characters/khota/character_khota_thumbnail.webp"),
    },
    fahes: {
      full: require("./characters/fahes/character_fahes_full.webp"),
      quiz: require("./characters/fahes/character_fahes_quiz.webp"),
      success: require("./characters/fahes/character_fahes_success.webp"),
      thinking: require("./characters/fahes/character_fahes_thinking.webp"),
      thumbnail: require("./characters/fahes/character_fahes_thumbnail.webp"),
    },
    rasheed: {
      full: require("./characters/rasheed/character_rasheed_full.webp"),
      advice: require("./characters/rasheed/character_rasheed_advice.webp"),
      happy: require("./characters/rasheed/character_rasheed_happy.webp"),
      pointing: require("./characters/rasheed/character_rasheed_pointing.webp"),
      success: require("./characters/rasheed/character_rasheed_success.webp"),
      thumbnail: require("./characters/rasheed/character_rasheed_thumbnail.webp"),
    },
    kholasa: {
      full: require("./characters/kholasa/character_kholasa_full.webp"),
      empty: require("./characters/kholasa/character_kholasa_empty.webp"),
      reading: require("./characters/kholasa/character_kholasa_reading.webp"),
      thumbnail: require("./characters/kholasa/character_kholasa_thumbnail.webp"),
    },
    sada: {
      full: require("./characters/sada/character_sada_full.webp"),
      noConnection: require("./characters/sada/character_sada_no_connection.webp"),
      voice: require("./characters/sada/character_sada_voice.webp"),
      thumbnail: require("./characters/sada/character_sada_thumbnail.webp"),
    },
  },
  empty: {
    apiError: require("./images/empty/empty_api_error.webp"),
    noResults: require("./images/empty/empty_no_results.webp"),
    quizzes: require("./images/empty/empty_quizzes.webp"),
    studyPlans: require("./images/empty/empty_study_plans.webp"),
    subjects: require("./images/empty/empty_subjects.webp"),
    todayTasks: require("./images/empty/empty_today_tasks.webp"),
    weekPlan: require("./images/empty/empty_week_plan.webp"),
  },
  success: {
    quizCompleted: require("./images/success/success_quiz_completed.webp"),
    subjectsSelected: require("./images/success/success_subjects_selected.webp"),
    taskCompleted: require("./images/success/success_task_completed.webp"),
  },
} as const;
