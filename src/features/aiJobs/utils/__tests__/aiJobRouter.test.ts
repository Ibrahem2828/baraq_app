import type { NavigationProp } from "@react-navigation/native";

import type { AppStackParamList } from "../../../../navigation/types";
import { openAIResultReference } from "../aiJobRouter";

const createNavigation = () => {
  const navigate = jest.fn();
  return {
    navigate,
    navigation: { navigate } as unknown as NavigationProp<AppStackParamList>,
  };
};

describe("openAIResultReference", () => {
  it.each([
    ["study_plan", 11, "StudyPlanDetails", { planId: 11 }],
    ["quiz", 12, "QuizDetails", { quizId: 12 }],
    ["recommendation", 13, "RecommendationDetails", { recommendationId: 13 }],
    ["summary", 14, "SummaryDetails", { summaryId: 14 }],
    ["transcription", 15, "TranscriptionDetails", { transcriptionId: 15 }],
  ] as const)("opens %s results", (resultType, resultId, route, params) => {
    const { navigate, navigation } = createNavigation();

    const result = openAIResultReference(navigation, { result_type: resultType, result_id: resultId });

    expect(result).toEqual({ opened: true });
    expect(navigate).toHaveBeenCalledWith(route, params);
  });

  it("does not navigate when the backend omits a valid result reference", () => {
    const { navigate, navigation } = createNavigation();

    const result = openAIResultReference(navigation, { result_type: "summary", result_id: null });

    expect(result).toEqual({
      opened: false,
      message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا.",
    });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("does not navigate for an unsupported result type", () => {
    const { navigate, navigation } = createNavigation();

    const result = openAIResultReference(navigation, { result_type: "unknown", result_id: 20 });

    expect(result).toEqual({ opened: false, message: "نوع النتيجة غير مدعوم في هذا الإصدار." });
    expect(navigate).not.toHaveBeenCalled();
  });
});