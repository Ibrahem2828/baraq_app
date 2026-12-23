import { StackActions, type NavigationProp } from "@react-navigation/native";
import { isCharacterAvailable } from "../../../config/featureFlags";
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

export const openAIResultReference = (
  navigation: NavigationProp<AppStackParamList>,
  result: AIResultReference,
  options: OpenResultOptions = {},
): AIJobResultRouteResult => {
  const { replaceCurrent = false } = options;
  const resultId = positive(result.result_id);
  if (!resultId) return { opened: false, message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا." };
  trackEvent({ name: "ai_result_opened", attributes: { resultType: result.result_type } });
  switch (result.result_type) {
    case "study_plan":
      if (replaceCurrent) navigation.dispatch(StackActions.replace("StudyPlanDetails", { planId: resultId }));
      else navigation.navigate("StudyPlanDetails", { planId: resultId });
      return { opened: true };
    case "quiz":
      if (replaceCurrent) navigation.dispatch(StackActions.replace("QuizDetails", { quizId: resultId }));
      else navigation.navigate("QuizDetails", { quizId: resultId });
      return { opened: true };
    case "recommendation":
      if (replaceCurrent) navigation.dispatch(StackActions.replace("RecommendationDetails", { recommendationId: resultId }));
      else navigation.navigate("RecommendationDetails", { recommendationId: resultId });
      return { opened: true };
    case "summary":
      if (!isCharacterAvailable("kholasa")) {
        return { opened: false, message: "هذه النتيجة غير متاحة في إصدار التطبيق الحالي." };
      }
      if (replaceCurrent) navigation.dispatch(StackActions.replace("SummaryDetails", { summaryId: resultId }));
      else navigation.navigate("SummaryDetails", { summaryId: resultId });
      return { opened: true };
    case "transcription":
      if (!isCharacterAvailable("sada")) {
        return { opened: false, message: "هذه النتيجة غير متاحة في إصدار التطبيق الحالي." };
      }
      if (replaceCurrent) navigation.dispatch(StackActions.replace("TranscriptionDetails", { transcriptionId: resultId }));
      else navigation.navigate("TranscriptionDetails", { transcriptionId: resultId });
      return { opened: true };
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
      navigation.dispatch(StackActions.replace("SummaryDetails", { summaryId, jobId: job.public_id }));
    } else {
      navigation.navigate("SummaryDetails", { summaryId, jobId: job.public_id });
    }
    return { opened: true };
  }
  if (job.character === "khota") {
    if (job.result_type !== "study_plan") return { opened: false, message: "مرجع الخطة غير صالح." };
    const planId = positive(job.result_id);
    if (!planId) return { opened: false, message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا." };
    // Carry the job id so the plan screen can offer the student their rating for this exact job.
    const params = uuid(job.public_id) ? { planId, jobId: job.public_id } : { planId };
    if (options.replaceCurrent) navigation.dispatch(StackActions.replace("StudyPlanDetails", params));
    else navigation.navigate("StudyPlanDetails", params);
    return { opened: true };
  }
  return openAIResultReference(navigation, job, options);
};
