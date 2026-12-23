import type { NavigationProp } from "@react-navigation/native";

import type { AppStackParamList } from "../../../../navigation/types";
import { openAIJobResult, openAIResultReference } from "../aiJobRouter";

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
    ["summary", 14, "SummaryDetails", { summaryId: 14 }],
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

  it("does not open transcription results in mobile V1", () => {
    const { navigate, navigation } = createNavigation();

    const result = openAIResultReference(navigation, { result_type: "transcription", result_id: 14 });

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

describe("openAIJobResult", () => {
  const job = (overrides: Record<string, unknown>) =>
    ({
      public_id: "00000000-0000-4000-8000-000000000001",
      character: "kholasa",
      task_type: "kholasa_generate_summary",
      status: "completed",
      result_type: "summary",
      result_id: "14",
      ...overrides,
    }) as never;

  it("opens a verified Khulasa summary with its job id", () => {
    const { navigate, navigation } = createNavigation();

    expect(openAIJobResult(navigation, job({}))).toEqual({ opened: true });
    expect(navigate).toHaveBeenCalledWith("SummaryDetails", {
      summaryId: 14,
      jobId: "00000000-0000-4000-8000-000000000001",
    });
  });

  it("rejects a Khulasa job that does not reference a summary", () => {
    const { navigate, navigation } = createNavigation();

    expect(openAIJobResult(navigation, job({ result_type: "study_plan" }))).toEqual({
      opened: false,
      message: "مرجع الملخّص غير صالح.",
    });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("opens a verified Khuta plan with its job id so the plan screen can offer its rating", () => {
    const { navigate, navigation } = createNavigation();

    expect(openAIJobResult(navigation, job({
      character: "khota", task_type: "khota_generate_plan", result_type: "study_plan", result_id: "11",
    }))).toEqual({ opened: true });
    expect(navigate).toHaveBeenCalledWith("StudyPlanDetails", {
      planId: 11,
      jobId: "00000000-0000-4000-8000-000000000001",
    });
  });

  it("rejects a Khuta plan that has no result reference", () => {
    const { navigate, navigation } = createNavigation();

    expect(openAIJobResult(navigation, job({
      character: "khota", task_type: "khota_generate_plan", result_type: "study_plan", result_id: null,
    }))).toEqual({ opened: false, message: "اكتملت المهمة، لكن لم يرسل الخادم مرجع نتيجة صالحًا." });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("rejects a Khuta job that does not reference a study plan", () => {
    const { navigate, navigation } = createNavigation();

    expect(openAIJobResult(navigation, job({ character: "khota", result_type: "summary" }))).toEqual({
      opened: false,
      message: "مرجع الخطة غير صالح.",
    });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("rejects incomplete jobs", () => {
    const { navigate, navigation } = createNavigation();

    expect(openAIJobResult(navigation, job({ status: "processing" }))).toEqual({
      opened: false,
      message: "لم تكتمل المهمة بعد.",
    });
    expect(navigate).not.toHaveBeenCalled();
  });
});
