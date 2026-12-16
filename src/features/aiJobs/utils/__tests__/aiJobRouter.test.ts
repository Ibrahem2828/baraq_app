import type { NavigationProp } from "@react-navigation/native";

import type { AppStackParamList } from "../../../../navigation/types";
import { openAIResultReference } from "../aiJobRouter";

const createNavigation = () => {
  const navigate = jest.fn();
  const dispatch = jest.fn();
  return {
    navigate,
    dispatch,
    navigation: { navigate, dispatch } as unknown as NavigationProp<AppStackParamList>,
  };
};

describe("openAIResultReference", () => {
  it.each([
    ["study_plan", 11, "StudyPlanDetails", { planId: 11 }],
    ["quiz", 12, "QuizDetails", { quizId: 12 }],
    ["recommendation", 13, "RecommendationDetails", { recommendationId: 13 }],
  ] as const)("opens %s results", (resultType, resultId, route, params) => {
    const { navigate, navigation } = createNavigation();

    const result = openAIResultReference(navigation, { result_type: resultType, result_id: resultId });

    expect(result).toEqual({ opened: true });
    expect(navigate).toHaveBeenCalledWith(route, params);
  });

  it.each([
    ["study_plan", 11, "StudyPlanDetails", { planId: 11 }],
    ["quiz", 12, "QuizDetails", { quizId: 12 }],
    ["recommendation", 13, "RecommendationDetails", { recommendationId: 13 }],
  ] as const)(
    "replaces the progress screen with a %s result so Back does not return to the finished job",
    (resultType, resultId, route, params) => {
      const { navigate, dispatch, navigation } = createNavigation();

      const result = openAIResultReference(
        navigation,
        { result_type: resultType, result_id: resultId },
        { replaceCurrent: true },
      );

      expect(result).toEqual({ opened: true });
      expect(navigate).not.toHaveBeenCalled();
      expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: "REPLACE", payload: { name: route, params } }));
    },
  );

  it.each(["summary", "transcription"])("does not open %s results in mobile V1", (resultType) => {
    const { navigate, navigation } = createNavigation();

    const result = openAIResultReference(navigation, { result_type: resultType, result_id: 14 });

    expect(result).toEqual({ opened: false, message: "هذه النتيجة غير متاحة في إصدار التطبيق الحالي." });
    expect(navigate).not.toHaveBeenCalled();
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
