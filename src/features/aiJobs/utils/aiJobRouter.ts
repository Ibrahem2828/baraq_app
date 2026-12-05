import type { NavigationProp } from "@react-navigation/native";
import { isCharacterAvailable } from "../../../config/featureFlags";
import type { AppStackParamList } from "../../../navigation/types";
import { trackEvent } from "../../../services/observability";
import type { AIJob } from "../types";

export type AIJobResultRouteResult = { opened: true } | { opened: false; message: string };
export type AIResultReference = { result_type: string | null | undefined; result_id: string | number | null | undefined };

export const openAIResultReference = (navigation: NavigationProp<AppStackParamList>, result: AIResultReference): AIJobResultRouteResult => {
  const resultId = Number(result.result_id);
  if (!Number.isFinite(resultId) || resultId <= 0) return { opened: false, message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا." };
  trackEvent({ name: "ai_result_opened", attributes: { resultType: result.result_type } });
  switch (result.result_type) {
    case "study_plan": navigation.navigate("StudyPlanDetails", { planId: resultId }); return { opened: true };
    case "quiz": navigation.navigate("QuizDetails", { quizId: resultId }); return { opened: true };
    case "recommendation": navigation.navigate("RecommendationDetails", { recommendationId: resultId }); return { opened: true };
    case "summary":
      if (!isCharacterAvailable("kholasa")) {
        return { opened: false, message: "هذه النتيجة غير متاحة في إصدار التطبيق الحالي." };
      }
      navigation.navigate("SummaryDetails", { summaryId: resultId });
      return { opened: true };
    case "transcription":
      if (!isCharacterAvailable("sada")) {
        return { opened: false, message: "هذه النتيجة غير متاحة في إصدار التطبيق الحالي." };
      }
      navigation.navigate("TranscriptionDetails", { transcriptionId: resultId });
      return { opened: true };
    default: return { opened: false, message: "نوع النتيجة غير مدعوم في هذا الإصدار." };
  }
};

export const openAIJobResult = (navigation: NavigationProp<AppStackParamList>, job: AIJob): AIJobResultRouteResult => openAIResultReference(navigation, job);
