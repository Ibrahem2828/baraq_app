import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react-native";

import { useHomeDashboard } from "../useHomeDashboard";

const mockAvailableCharacters = new Set<string>(["kholasa", "khota"]);
const mockGetQuizzes = jest.fn();
const mockGetQuizAttempts = jest.fn();
const mockGetRecommendations = jest.fn();
const mockGetStudyPlans = jest.fn();
const mockGetTodayPlan = jest.fn();
const mockGetUserSubjects = jest.fn();
const mockGetActiveAIJobs = jest.fn();

jest.mock("../../../../config/featureFlags", () => ({
  isCharacterAvailable: (key: string) => mockAvailableCharacters.has(key),
}));
jest.mock("../../../quizzes/api/quizzesApi", () => ({
  getQuizzesApi: (...args: unknown[]) => mockGetQuizzes(...args),
  getQuizAttemptsApi: (...args: unknown[]) => mockGetQuizAttempts(...args),
}));
jest.mock("../../../recommendations/api/recommendationsApi", () => ({
  getRecommendationsApi: (...args: unknown[]) => mockGetRecommendations(...args),
}));
jest.mock("../../../studyPlans/api/studyPlansApi", () => ({
  getStudyPlansApi: (...args: unknown[]) => mockGetStudyPlans(...args),
  getTodayPlanApi: (...args: unknown[]) => mockGetTodayPlan(...args),
}));
jest.mock("../../../subjects/api/subjectsApi", () => ({
  getUserSubjectsApi: (...args: unknown[]) => mockGetUserSubjects(...args),
}));
jest.mock("../../../aiJobs/storage/activeAIJobsStorage", () => ({
  getActiveAIJobs: (...args: unknown[]) => mockGetActiveAIJobs(...args),
  subscribeToActiveAIJobs: () => () => undefined,
}));

const todayPlan = {
  date: "2026-12-24",
  summary: { total_tasks: 4, completed_tasks: 0, pending_tasks: 4, total_estimated_minutes: 90 },
  tasks: [1, 2, 3, 4].map((id) => ({
    id,
    title: `مهمة ${id}`,
    description: "",
    task_date: "2026-12-24",
    estimated_minutes: 20,
    priority: "medium",
    status: "pending",
    order: id,
    completed_at: null,
    plan: { id: 3, title: "خطة", status: "active", subject: {} },
  })),
};

const attempt = { id: 7, quiz: { id: 2, title: "اختبار" } };
const advice = (id: number, title: string, created_at: string) => ({
  id,
  title,
  next_best_action: `خطوة ${id}`,
  created_at,
});

const renderDashboard = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const view = renderHook(() => useHomeDashboard(), { wrapper });
  return { ...view, client };
};

beforeEach(() => {
  mockAvailableCharacters.clear();
  ["kholasa", "khota"].forEach((key) => mockAvailableCharacters.add(key));
  mockGetQuizzes.mockReset().mockResolvedValue({ count: 0, results: [] });
  mockGetQuizAttempts.mockReset().mockResolvedValue({ count: 0, results: [] });
  mockGetRecommendations.mockReset().mockResolvedValue({ count: 0, results: [] });
  mockGetStudyPlans.mockReset().mockResolvedValue({ count: 1, results: [{}] });
  mockGetTodayPlan.mockReset().mockResolvedValue(todayPlan);
  mockGetUserSubjects.mockReset().mockResolvedValue({ count: 2, results: [{}, {}] });
  mockGetActiveAIJobs.mockReset().mockResolvedValue([]);
});

test("off-roster characters never fire their queries and cannot affect the home mode", async () => {
  mockGetStudyPlans.mockResolvedValue({ count: 0, results: [] });
  mockGetQuizzes.mockResolvedValue({ count: 5, results: [{}] });
  mockGetQuizAttempts.mockResolvedValue({ count: 1, results: [attempt] });
  mockGetRecommendations.mockResolvedValue({
    count: 1,
    results: [advice(1, "نصيحة", "2026-12-24T00:00:00Z")],
  });
  const { result, client } = renderDashboard();

  await waitFor(() => expect(result.current.mode).toBe("new"));
  expect(result.current.characters).toEqual({
    kholasa: true,
    khota: true,
    fahes: false,
    rasheed: false,
  });
  expect(mockGetStudyPlans).toHaveBeenCalledTimes(1);
  expect(mockGetQuizzes).not.toHaveBeenCalled();
  expect(mockGetQuizAttempts).not.toHaveBeenCalled();
  expect(mockGetRecommendations).not.toHaveBeenCalled();
  expect(result.current.inProgressAttempt).toBeUndefined();
  expect(result.current.advice.latest).toBeUndefined();
  client.clear();
});

test("on-roster aggregation exposes the dashboard slices and latest advice", async () => {
  ["fahes", "rasheed"].forEach((key) => mockAvailableCharacters.add(key));
  mockGetQuizzes.mockResolvedValue({ count: 0, results: [] });
  mockGetQuizAttempts.mockResolvedValue({ count: 1, results: [attempt] });
  mockGetRecommendations.mockResolvedValue({
    count: 3,
    results: [
      advice(1, "قديمة", "2026-12-20T00:00:00Z"),
      advice(2, "الأحدث", "2026-12-24T00:00:00Z"),
      advice(3, "وسطى", "2026-12-22T00:00:00Z"),
    ],
  });
  mockGetUserSubjects.mockResolvedValue({ count: 0, results: [] });
  const { result, client } = renderDashboard();

  await waitFor(() => {
    expect(result.current.mode).toBe("returning");
    expect(result.current.advice.latest?.title).toBe("الأحدث");
    expect(result.current.inProgressAttempt?.id).toBe(7);
    expect(result.current.today.tasks).toHaveLength(3);
  });
  expect(result.current.characters).toEqual({
    kholasa: true,
    khota: true,
    fahes: true,
    rasheed: true,
  });
  expect(result.current.today.total).toBe(4);
  expect(result.current.hasNoSubjects).toBe(true);
  expect(mockGetQuizzes).toHaveBeenCalledWith({ page_size: 1, ordering: "-created_at" });
  expect(mockGetQuizAttempts).toHaveBeenCalledWith({
    status: "in_progress",
    page_size: 1,
    ordering: "-started_at",
  });
  expect(mockGetRecommendations).toHaveBeenCalledWith({ page_size: 30 });
  client.clear();
});
