import type { NavigationProp } from "@react-navigation/native";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { navigateTo, replaceTo } from "../../../navigation/guardedNavigation";
import type { AppStackParamList } from "../../../navigation/types";
import { trackEvent } from "../../../services/observability";
import { positive, uuid } from "../../conversation/content";
import type { AIJob } from "../types";

export type AIJobResultRouteResult = { opened: true } | { opened: false; message: string };
export type AIResultReference = { result_type: string | null | undefined; result_id: string | number | null | undefined };

export type OpenResultOptions = {
  /** Replace the calling screen (the job progress screen) instead of stacking the result on top of it, so Back leaves the finished job behind. */
  replaceCurrent?: boolean;
};

const UNAVAILABLE_RESULT: AIJobResultRouteResult = {
  opened: false,
  message: "هذه النتيجة غير متاحة في إصدار التطبيق الحالي.",
};

export const openAIResultReference = (
  navigation: NavigationProp<AppStackParamList>,
  result: AIResultReference,
  options: OpenResultOptions = {},
): AIJobResultRouteResult => {
  const { replaceCurrent = false } = options;
  const resultId = positive(result.result_id);
  if (!resultId) return { opened: false, message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا." };
  trackEvent({ name: "ai_result_opened", attributes: { resultType: result.result_type } });
  // Every branch goes through the guarded helpers: a result whose feature flag is off is reported
  // as unavailable instead of navigating to a route that AppNavigator did not register.
  switch (result.result_type) {
    case "study_plan":
      if (replaceCurrent) replaceTo(navigation, "StudyPlanDetails", { planId: resultId });
      else navigateTo(navigation, "StudyPlanDetails", { planId: resultId });
      return { opened: true };
    case "quiz": {
      const opened = replaceCurrent
        ? replaceTo(navigation, "QuizDetails", { quizId: resultId })
        : navigateTo(navigation, "QuizDetails", { quizId: resultId });
      return opened ? { opened: true } : UNAVAILABLE_RESULT;
    }
    case "recommendation": {
      const opened = replaceCurrent
        ? replaceTo(navigation, "RecommendationDetails", { recommendationId: resultId })
        : navigateTo(navigation, "RecommendationDetails", { recommendationId: resultId });
      return opened ? { opened: true } : UNAVAILABLE_RESULT;
    }
    case "summary": {
      const opened = replaceCurrent
        ? replaceTo(navigation, "SummaryDetails", { summaryId: resultId })
        : navigateTo(navigation, "SummaryDetails", { summaryId: resultId });
      return opened ? { opened: true } : UNAVAILABLE_RESULT;
    }
    case "transcription": {
      const opened = replaceCurrent
        ? replaceTo(navigation, "TranscriptionDetails", { transcriptionId: resultId })
        : navigateTo(navigation, "TranscriptionDetails", { transcriptionId: resultId });
      return opened ? { opened: true } : UNAVAILABLE_RESULT;
    }
    default: return { opened: false, message: "نوع النتيجة غير مدعوم في هذا الإصدار." };
  }
};

export const openAIJobResult = (
  navigation: NavigationProp<AppStackParamList>,
  job: AIJob,
  options: OpenResultOptions = {},
): AIJobResultRouteResult => {
  if (job.status !== "completed") return { opened: false, message: "لم تكتمل المهمة بعد." };
  if (job.character === "kholasa") {
    const summaryId = positive(job.result_id);
    if (!summaryId || job.result_type !== "summary" || !uuid(job.public_id) || !isCharacterAvailable("kholasa")) {
      return { opened: false, message: "مرجع الملخّص غير صالح." };
    }
    if (options.replaceCurrent) {
      replaceTo(navigation, "SummaryDetails", { summaryId, jobId: job.public_id });
    } else {
      navigateTo(navigation, "SummaryDetails", { summaryId, jobId: job.public_id });
    }
    return { opened: true };
  }
  if (job.character === "khota") {
    if (job.result_type !== "study_plan") return { opened: false, message: "مرجع الخطة غير صالح." };
    const planId = positive(job.result_id);
    if (!planId) return { opened: false, message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا." };
    // Carry the job id so the plan screen can offer the student their rating for this exact job.
    const params = uuid(job.public_id) ? { planId, jobId: job.public_id } : { planId };
    if (options.replaceCurrent) replaceTo(navigation, "StudyPlanDetails", params);
    else navigateTo(navigation, "StudyPlanDetails", params);
    return { opened: true };
  }
  return openAIResultReference(navigation, job, options);
};
