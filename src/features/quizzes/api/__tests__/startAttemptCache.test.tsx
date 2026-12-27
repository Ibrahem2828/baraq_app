import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";

import { quizzesQueryKeys, useStartQuizAttemptMutation } from "../quizzesQueries";

const mockStart = jest.fn();

jest.mock("../quizzesApi", () => ({
  ...jest.requireActual("../quizzesApi"),
  startQuizAttemptApi: (...args: unknown[]) => mockStart(...args),
}));

// Shape recorded from POST /quizzes/{id}/start/ on the local backend (ce57fb5):
// `quiz` is the quiz snapshot (no attempt id/status/answers), not an attempt detail.
const startResponse = {
  attempt_id: 1,
  quiz: { id: 2, title: "اختبار قوانين نيوتن", status: "published", questions: [{ id: 1 }] },
  questions: [{ id: 1 }],
  started_at: "2026-12-16T21:37:10Z",
  time_limit_minutes: null,
  status: "in_progress",
};

it("does not seed the attempt cache with the quiz snapshot", async () => {
  mockStart.mockResolvedValue(startResponse);
  const client = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useStartQuizAttemptMutation(), { wrapper });

  await act(async () => {
    await result.current.mutateAsync({ quizId: 2 });
    unmount();
  });

  // The solve screen reads attempt.quiz.questions; a snapshot here has no `quiz`
  // and crashed it. The attempt must come from its own request instead.
  expect(client.getQueryData(quizzesQueryKeys.quizAttempt(1))).toBeUndefined();
  client.clear();
});
