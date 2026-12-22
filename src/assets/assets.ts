export const assets = {
  logos: {
    primary: require("./logos/logo_baraq_primary.png"),
    icon: require("./logos/logo_baraq_icon.png"),
    wordmark: require("./logos/logo_baraq_wordmark.png"),
    dark: require("./logos/logo_baraq_dark.png"),
  },
  backgrounds: {
    splashLight: require("./images/backgrounds/bg_splash_light.png"),
    homeSoftGems: require("./images/backgrounds/bg_home_soft_gems.png"),
    resultCelebration: require("./images/backgrounds/bg_result_celebration.png"),
  },
  images: {
    backgrounds: {
      splashLight: require("./images/backgrounds/bg_splash_light.png"),
      homeSoftGems: require("./images/backgrounds/bg_home_soft_gems.png"),
      onboardingGradient: require("./images/backgrounds/bg_onboarding_gradient.png"),
      resultCelebration: require("./images/backgrounds/bg_result_celebration.png"),
    },
    onboarding: {
      learningCompanions: require("./images/onboarding/onboarding_learning_companions.png"),
      quizFahes: require("./images/onboarding/onboarding_quiz_fahes.png"),
      smartPlanKhota: require("./images/onboarding/onboarding_smart_plan_khota.png"),
    },
  },
  characters: {
    khota: {
      full: require("./characters/khota/character_khota_full.png"),
      happy: require("./characters/khota/character_khota_happy.png"),
      pointing: require("./characters/khota/character_khota_pointing.png"),
      success: require("./characters/khota/character_khota_success.png"),
      thinking: require("./characters/khota/character_khota_thinking.png"),
      thumbnail: require("./characters/khota/character_khota_thumbnail.png"),
    },
    fahes: {
      full: require("./characters/fahes/character_fahes_full.png"),
      quiz: require("./characters/fahes/character_fahes_quiz.png"),
      success: require("./characters/fahes/character_fahes_success.png"),
      thinking: require("./characters/fahes/character_fahes_thinking.png"),
      thumbnail: require("./characters/fahes/character_fahes_thumbnail.png"),
    },
    rasheed: {
      full: require("./characters/rasheed/character_rasheed_full.png"),
      advice: require("./characters/rasheed/character_rasheed_advice.png"),
      happy: require("./characters/rasheed/character_rasheed_happy.png"),
      pointing: require("./characters/rasheed/character_rasheed_pointing.png"),
      success: require("./characters/rasheed/character_rasheed_success.png"),
      thumbnail: require("./characters/rasheed/character_rasheed_thumbnail.png"),
    },
    kholasa: {
      full: require("./characters/kholasa/character_kholasa_full.png"),
      empty: require("./characters/kholasa/character_kholasa_empty.png"),
      reading: require("./characters/kholasa/character_kholasa_reading.png"),
      thumbnail: require("./characters/kholasa/character_kholasa_thumbnail.png"),
    },
    sada: {
      full: require("./characters/sada/character_sada_full.png"),
      noConnection: require("./characters/sada/character_sada_no_connection.png"),
      voice: require("./characters/sada/character_sada_voice.png"),
      thumbnail: require("./characters/sada/character_sada_thumbnail.png"),
    },
  },
  empty: {
    apiError: require("./images/empty/empty_api_error.png"),
    noResults: require("./images/empty/empty_no_results.png"),
    quizzes: require("./images/empty/empty_quizzes.png"),
    studyPlans: require("./images/empty/empty_study_plans.png"),
    subjects: require("./images/empty/empty_subjects.png"),
    todayTasks: require("./images/empty/empty_today_tasks.png"),
    weekPlan: require("./images/empty/empty_week_plan.png"),
  },
  success: {
    quizCompleted: require("./images/success/success_quiz_completed.png"),
    subjectsSelected: require("./images/success/success_subjects_selected.png"),
    taskCompleted: require("./images/success/success_task_completed.png"),
  },
} as const;
