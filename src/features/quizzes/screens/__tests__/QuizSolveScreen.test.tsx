import React from "react";
import { Alert } from "react-native";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";

import { QuizSolveScreen } from "../QuizSolveScreen";

const mockSaveAnswer = jest.fn();
const mockSubmit = jest.fn();
const mockRefetch = jest.fn();

const attempt = {
  id: 1,
  status: "in_progress",
  started_at: "2026-12-16T21:37:10Z",
  answers: [],
  quiz: {
    id: 2,
    title: "اختبار قوانين نيوتن",
    time_limit_minutes: null as number | null,
    questions: [
      {
        id: 1,
        text: "ما وحدة قياس القوة؟",
        question_type: "mcq",
        choices: [
          { id: 10, text: "نيوتن", order: 1 },
          { id: 11, text: "جول", order: 2 },
        ],
      },
      { id: 2, text: "اذكر صيغة القانون الثاني.", question_type: "short_answer", choices: [] },
    ],
  },
};

let mockCurrentAttempt: typeof attempt = attempt;
let mockAbandon = jest.fn();

jest.mock("../../../../config/featureFlags", () => ({
  featureFlags: { fahes: true, rasheed: false, kholasa: true, sada: false, firstLecture: false, organizations: false },
  isCharacterAvailable: (key: string) => key === "fahes" || key === "kholasa" || key === "khota",
}));
jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../api/quizzesQueries", () => ({
  useQuizAttemptDetailQuery: () => ({
    data: mockCurrentAttempt,
    isLoading: false,
    isError: false,
    refetch: (...args: unknown[]) => mockRefetch(...args),
  }),
  useSubmitQuizAnswerMutation: () => ({
    mutateAsync: (...args: unknown[]) => mockSaveAnswer(...args),
    isPending: false,
  }),
  useSubmitQuizMutation: () => ({
    mutateAsync: (...args: unknown[]) => mockSubmit(...args),
    isPending: false,
  }),
  useAbandonQuizAttemptMutation: () => ({ mutateAsync: (...args: unknown[]) => mockAbandon(...args), isPending: false, error: null }),
}));

const navigation = { replace: jest.fn(), navigate: jest.fn(), dispatch: jest.fn() };

const renderScreen = () =>
  render(
    <QuizSolveScreen
      navigation={navigation as never}
      route={{ key: "k", name: "QuizSolve", params: { attemptId: 1 } } as never}
    />,
  );

beforeEach(() => {
  jest.restoreAllMocks();
  mockCurrentAttempt = attempt;
  mockAbandon = jest.fn().mockResolvedValue(undefined);
  mockSaveAnswer.mockReset().mockResolvedValue(attempt);
  mockSubmit.mockReset().mockResolvedValue({});
  mockRefetch.mockReset().mockResolvedValue({ data: attempt });
  navigation.replace.mockReset();
  navigation.dispatch.mockReset();
});
afterEach(() => {
  jest.useRealTimers();
});

const answerFirstAndGoToLast = async (screen: ReturnType<typeof renderScreen>) => {
  fireEvent.press(screen.getByText("نيوتن"));
  await waitFor(() => expect(mockSaveAnswer).toHaveBeenCalled());
  fireEvent.press(screen.getByText("التالي"));
  await waitFor(() => expect(screen.getByText("تسليم")).toBeTruthy());
};

it("asks before submitting with unanswered questions and sends only the answered one", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  const screen = renderScreen();
  await answerFirstAndGoToLast(screen);

  fireEvent.press(screen.getByText("تسليم"));

  expect(alert).toHaveBeenCalledTimes(1);
  expect(mockSubmit).not.toHaveBeenCalled();
  const [title, message, buttons] = alert.mock.calls[0];
  expect(title).toBe("أسئلة بلا إجابة");
  expect(String(message)).toContain("2");

  await buttons?.find((button) => button.text === "سلّم الآن")?.onPress?.();
  await waitFor(() => expect(mockSubmit).toHaveBeenCalledTimes(1));
  expect(mockSubmit.mock.calls[0][0].payload.answers).toEqual([{ question: 1, selected_choice: 10 }]);
  expect(navigation.replace).toHaveBeenCalledWith("QuizResult", { attemptId: 1 });
});

it("sends one submission when the confirmation is pressed twice quickly", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  const screen = renderScreen();
  await answerFirstAndGoToLast(screen);
  fireEvent.press(screen.getByText("تسليم"));

  const confirm = alert.mock.calls[0][2]?.find((button) => button.text === "سلّم الآن");
  void confirm?.onPress?.();
  void confirm?.onPress?.();

  await waitFor(() => expect(mockSubmit).toHaveBeenCalled());
  expect(mockSubmit).toHaveBeenCalledTimes(1);
});

it("opens the result when the server says the attempt was already submitted", async () => {
  jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  mockSubmit.mockRejectedValue({ message: "This attempt has already been submitted." });
  mockRefetch.mockResolvedValue({ data: { ...attempt, status: "submitted" } });
  const alert = Alert.alert as jest.Mock;
  const screen = renderScreen();
  await answerFirstAndGoToLast(screen);
  fireEvent.press(screen.getByText("تسليم"));

  void alert.mock.calls[0][2].find((button: { text: string }) => button.text === "سلّم الآن").onPress();

  await waitFor(() =>
    expect(navigation.replace).toHaveBeenCalledWith("QuizResult", { attemptId: 1 }),
  );
});

it("shows the countdown and auto-submits the attempt when time runs out", async () => {
  jest.useFakeTimers().setSystemTime(new Date("2026-12-16T21:37:10Z"));
  mockCurrentAttempt = { ...attempt, quiz: { ...attempt.quiz, time_limit_minutes: 1 } };
  const screen = renderScreen();

  expect(screen.getByText(/1:00/)).toBeTruthy();
  fireEvent.press(screen.getByText("جول"));
  await act(async () => {
    await Promise.resolve();
  });
  expect(mockSaveAnswer).toHaveBeenCalledWith({
    attemptId: 1,
    payload: { question: 1, selected_choice: 11 },
  });

  await act(async () => {
    jest.advanceTimersByTime(45_000);
  });
  expect(screen.getByText(/0:15/)).toBeTruthy();
  expect(navigation.replace).not.toHaveBeenCalled();

  await act(async () => {
    jest.advanceTimersByTime(15_000);
  });
  expect(mockSubmit).toHaveBeenCalledTimes(1);
  expect(mockSubmit).toHaveBeenCalledWith({
    attemptId: 1,
    payload: { answers: [{ question: 1, selected_choice: 11 }] },
  });
  expect(navigation.replace).toHaveBeenCalledWith("QuizResult", { attemptId: 1 });
});

it("abandons the attempt only after the student confirms", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  const screen = renderScreen();

  fireEvent.press(screen.getByText("ترك المحاولة"));
  expect(alert.mock.calls[0][0]).toBe("إنهاء المحاولة");
  const confirm = alert.mock.calls[0][2]?.find((button) => button.text === "إنهاء");
  await act(async () => {
    await confirm?.onPress?.();
  });

  expect(mockAbandon).toHaveBeenCalledWith(1);
  expect(navigation.dispatch).toHaveBeenCalledWith(
    expect.objectContaining({ type: "POP_TO", payload: expect.objectContaining({ name: "MainTabs", params: { screen: "Quizzes" } }) }),
  );
});
