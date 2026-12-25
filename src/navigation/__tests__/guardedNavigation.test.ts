import { StackActions } from "@react-navigation/native";

import { navigateTo, replaceTo, type Navigable } from "../guardedNavigation";
import { isRouteAvailable, type AppRouteName } from "../routeRegistry";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  dispatch: jest.fn(),
});

const asNavigable = (navigation: object) => navigation as unknown as Navigable;

describe("navigateTo", () => {
  it("navigates to an always-on route with its params", () => {
    const navigation = createNavigation();

    expect(navigateTo(asNavigable(navigation), "StudyPlanDetails", { planId: 7 })).toBe(true);
    expect(navigation.navigate).toHaveBeenCalledWith("StudyPlanDetails", { planId: 7 });
  });

  it("navigates to a param-less route without a params argument", () => {
    const navigation = createNavigation();

    expect(navigateTo(asNavigable(navigation), "Khota")).toBe(true);
    expect(navigation.navigate).toHaveBeenCalledWith("Khota");
  });

  it("navigates to a route whose gate is open (Khulasa in V1)", () => {
    const navigation = createNavigation();

    expect(navigateTo(asNavigable(navigation), "SummaryDetails", { summaryId: 3, jobId: "job-1" })).toBe(true);
    expect(navigation.navigate).toHaveBeenCalledWith("SummaryDetails", { summaryId: 3, jobId: "job-1" });
  });

  it.each<[AppRouteName, unknown]>([
    ["QuizList", undefined],
    ["QuizCreate", undefined],
    ["QuizDetails", { quizId: 1 }],
    ["QuizSolve", { attemptId: 1 }],
    ["QuizResult", { attemptId: 1 }],
    ["Recommendations", undefined],
    ["RecommendationDetails", { recommendationId: 1 }],
    ["Sada", undefined],
    ["Transcriptions", undefined],
    ["TranscriptionDetails", { transcriptionId: 1 }],
    ["JoinOrganization", undefined],
    ["FirstLecture", undefined],
    ["Rasheed", undefined],
    ["Fahes", undefined],
  ])("is a no-op for gated-off route %s", (route, params) => {
    const navigation = createNavigation();
    expect(isRouteAvailable(route)).toBe(false);

    const result = params === undefined
      ? navigateTo(asNavigable(navigation), route)
      : navigateTo(asNavigable(navigation), route, params as never);

    expect(result).toBe(false);
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(navigation.dispatch).not.toHaveBeenCalled();
  });
});

describe("replaceTo", () => {
  it("replaces with navigation.replace on a native stack", () => {
    const navigation = createNavigation();

    expect(replaceTo(asNavigable(navigation), "StudyPlanDetails", { planId: 4 })).toBe(true);
    expect(navigation.replace).toHaveBeenCalledWith("StudyPlanDetails", { planId: 4 });
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(navigation.dispatch).not.toHaveBeenCalled();
  });

  it("dispatches StackActions.replace for a navigation prop without replace (the AI job router shape)", () => {
    const navigation = { navigate: jest.fn(), dispatch: jest.fn() };

    expect(replaceTo(asNavigable(navigation), "SummaryDetails", { summaryId: 2 })).toBe(true);
    expect(navigation.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "REPLACE", payload: { name: "SummaryDetails", params: { summaryId: 2 } } }),
    );
    expect(navigation.dispatch).toHaveBeenCalledWith(StackActions.replace("SummaryDetails", { summaryId: 2 }));
  });

  it("is a no-op when the target route's gate is closed", () => {
    const navigation = createNavigation();
    const dispatchOnly = { navigate: jest.fn(), dispatch: jest.fn() };

    expect(replaceTo(asNavigable(navigation), "QuizResult", { attemptId: 9 })).toBe(false);
    expect(replaceTo(asNavigable(dispatchOnly), "TranscriptionDetails", { transcriptionId: 5 })).toBe(false);
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(navigation.dispatch).not.toHaveBeenCalled();
    expect(dispatchOnly.dispatch).not.toHaveBeenCalled();
  });
});
