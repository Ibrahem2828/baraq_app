import { act, renderHook, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";

import { useQuizSolve } from "../useQuizSolve";

type AttemptFixture = {
  id: number;
  status: string;
  started_at: string;
  answers: { question: number; selected_choice?: number | null; text_answer?: string }[];
  quiz: {
    id: number;
    title: string;
    time_limit_minutes: number | null;
    questions: {
      id: number;
      text: string;
      question_type: "mcq" | "short_answer";
      choices: { id: number; text: string; order: number }[];
    }[];
  };
};

const baseAttempt = (): AttemptFixture => ({
  id: 1,
  status: "in_progress",
  started_at: "2026-12-21T10:00:00Z",
  answers: [],
  quiz: {
    id: 2,
    title: "اختبار قوانين نيوتن",
    time_limit_minutes: null,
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
});

const mockSaveAnswer = jest.fn();
const mockSubmit = jest.fn();
const mockAbandon = jest.fn();
let mockAbandonError: { message: string } | null = null;
let mockAttemptQuery: {
  data: AttemptFixture | undefined;
  isLoading: boolean;
  isError: boolean;
  error?: { message?: string };
  refetch: jest.Mock;
};

jest.mock("../../api/quizzesQueries", () => ({
  useQuizAttemptDetailQuery: () => mockAttemptQuery,
  useSubmitQuizAnswerMutation: () => ({ mutateAsync: mockSaveAnswer, isPending: false }),
  useSubmitQuizMutation: () => ({ mutateAsync: mockSubmit, isPending: false }),
  useAbandonQuizAttemptMutation: () => ({
    mutateAsync: mockAbandon,
    isPending: false,
    get error() {
      return mockAbandonError;
    },
  }),
}));

const readyAttempt = (overrides: Partial<AttemptFixture> = {}): AttemptFixture => {
  const attempt = baseAttempt();
  const quizOverrides = overrides.quiz ?? {};
  return { ...attempt, ...overrides, quiz: { ...attempt.quiz, ...quizOverrides } };
};

const renderSolve = (onOpenResult = jest.fn(), onAbandoned = jest.fn()) => {
  const view = renderHook(() => useQuizSolve({ attemptId: 1, onOpenResult, onAbandoned }));
  return { ...view, onOpenResult, onAbandoned };
};

beforeEach(() => {
  jest.restoreAllMocks();
  mockSaveAnswer.mockReset().mockResolvedValue({});
  mockSubmit.mockReset().mockResolvedValue({});
  mockAbandon.mockReset().mockResolvedValue(undefined);
  mockAbandonError = null;
  mockAttemptQuery = {
    data: readyAttempt(),
    isLoading: false,
    isError: false,
    refetch: jest.fn().mockResolvedValue({ data: readyAttempt() }),
  };
});

afterEach(() => {
  jest.useRealTimers();
});

describe("useQuizSolve phases", () => {
  it("reports loading while the attempt is being fetched", () => {
    mockAttemptQuery = { data: undefined, isLoading: true, isError: false, refetch: jest.fn() };
    const { result } = renderSolve();

    expect(result.current.phase).toBe("loading");
  });

  it("reports an error with the server message and retries on demand", () => {
    const refetch = jest.fn();
    mockAttemptQuery = {
      data: undefined,
      isLoading: false,
      isError: true,
      error: { message: "تعذر تحميل المحاولة" },
      refetch,
    };
    const { result } = renderSolve();

    expect(result.current.phase).toBe("error");
    expect(result.current.errorMessage).toBe("تعذر تحميل المحاولة");
    act(() => result.current.retry());
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("reports a submitted attempt and offers the result screen", () => {
    mockAttemptQuery = {
      data: readyAttempt({ status: "submitted" }),
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    };
    const { result, onOpenResult } = renderSolve();

    expect(result.current.phase).toBe("submitted");
    act(() => result.current.openResult());
    expect(onOpenResult).toHaveBeenCalledTimes(1);
  });

  it("reports empty when the attempt has no questions", () => {
    mockAttemptQuery = {
      data: readyAttempt({ quiz: { ...baseAttempt().quiz, questions: [] } }),
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    };
    const { result } = renderSolve();

    expect(result.current.phase).toBe("empty");
    expect(result.current.currentQuestion).toBeUndefined();
  });
});

describe("useQuizSolve answer selection", () => {
  it("saves a selected choice immediately and marks it clean", async () => {
    const { result } = renderSolve();

    act(() => result.current.selectChoice(11));
    expect(result.current.currentAnswer).toMatchObject({ selected_choice: 11, dirty: true });
    expect(mockSaveAnswer).toHaveBeenCalledWith({
      attemptId: 1,
      payload: { question: 1, selected_choice: 11 },
    });

    await waitFor(() => expect(result.current.feedbackMessage).toBe("تم حفظ الإجابة."));
    expect(result.current.currentAnswer).toMatchObject({ selected_choice: 11, dirty: false });
  });

  it("keeps the answer dirty and shows the error when saving the choice fails", async () => {
    mockSaveAnswer.mockRejectedValueOnce({ message: "تعذّر الاتصال" });
    const { result } = renderSolve();

    act(() => result.current.selectChoice(10));

    await waitFor(() => expect(result.current.feedbackMessage).toBe("تعذّر الاتصال"));
    expect(result.current.currentAnswer).toMatchObject({ selected_choice: 10, dirty: true });
  });

  it("saves a dirty answer before moving to the next question", async () => {
    const { result } = renderSolve();

    act(() => result.current.goNext());

    await waitFor(() => expect(result.current.currentIndex).toBe(1));
    expect(mockSaveAnswer).not.toHaveBeenCalled();
    expect(result.current.currentQuestion?.id).toBe(2);
  });

  it("stays on the current question when saving a dirty answer fails before moving on", async () => {
    mockSaveAnswer.mockRejectedValueOnce({ message: "تعذّر الحفظ" });
    const { result } = renderSolve();

    // Question 2 is the short-answer question: typing makes it dirty, so moving on must save it first.
    await act(async () => {
      result.current.goNext();
    });
    expect(result.current.currentIndex).toBe(1);
    act(() => result.current.changeText("إجابة غير محفوظة"));
    await act(async () => {
      result.current.goNext();
    });

    expect(mockSaveAnswer).toHaveBeenCalledWith({
      attemptId: 1,
      payload: { question: 2, text_answer: "إجابة غير محفوظة" },
    });
    expect(result.current.feedbackMessage).toBe("تعذّر الحفظ");
    expect(result.current.currentIndex).toBe(1);
  });
});

describe("useQuizSolve submitting", () => {
  it("asks before submitting unanswered questions, reviews them, then sends only answered ones", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    const { result, onOpenResult } = renderSolve();

    // Both questions are unanswered at first; "راجع الأسئلة" takes the student to the first one (index 0).
    await act(async () => {
      result.current.goNext();
    });
    expect(result.current.currentIndex).toBe(1);

    act(() => result.current.submit());
    expect(alert).toHaveBeenCalledTimes(1);
    const [title, message, buttons] = alert.mock.calls[0];
    expect(title).toBe("أسئلة بلا إجابة");
    expect(String(message)).toContain("1، 2");
    expect(mockSubmit).not.toHaveBeenCalled();

    await act(async () => {
      await buttons?.find((button) => button.text === "راجع الأسئلة")?.onPress?.();
    });
    expect(result.current.currentIndex).toBe(0);

    // Answer the first question, return to the last one and hand in: only the answered one is sent.
    act(() => result.current.selectChoice(10));
    await waitFor(() => expect(result.current.currentAnswer?.dirty).toBe(false));
    await act(async () => {
      result.current.goNext();
    });
    expect(result.current.currentIndex).toBe(1);
    act(() => result.current.submit());
    expect(alert).toHaveBeenCalledTimes(2);
    const confirmButtons = alert.mock.calls[1][2];
    await act(async () => {
      await confirmButtons?.find((button) => button.text === "سلّم الآن")?.onPress?.();
    });

    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith({
      attemptId: 1,
      payload: { answers: [{ question: 1, selected_choice: 10 }] },
    });
    expect(onOpenResult).toHaveBeenCalledTimes(1);
  });

  it("submits every answered choice and short answer without asking when nothing is unanswered", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    const { result, onOpenResult } = renderSolve();

    act(() => result.current.selectChoice(11));
    await waitFor(() => expect(result.current.currentAnswer?.dirty).toBe(false));
    await act(async () => {
      result.current.goNext();
    });
    act(() => result.current.changeText("ق = ك × ت"));
    expect(result.current.currentAnswer).toMatchObject({ text_answer: "ق = ك × ت", dirty: true });

    await act(async () => {
      result.current.submit();
    });
    await waitFor(() => expect(onOpenResult).toHaveBeenCalledTimes(1));

    expect(alert).not.toHaveBeenCalled();
    expect(mockSaveAnswer).toHaveBeenLastCalledWith({
      attemptId: 1,
      payload: { question: 2, text_answer: "ق = ك × ت" },
    });
    expect(mockSubmit).toHaveBeenCalledWith({
      attemptId: 1,
      payload: {
        answers: [
          { question: 1, selected_choice: 11 },
          { question: 2, text_answer: "ق = ك × ت" },
        ],
      },
    });
  });

  it("opens the result when the server says the attempt was already submitted", async () => {
    jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    mockSubmit.mockRejectedValueOnce({ message: "already submitted" });
    mockAttemptQuery.refetch.mockResolvedValueOnce({
      data: readyAttempt({ status: "submitted" }),
    });
    const { result, onOpenResult } = renderSolve();

    act(() => result.current.selectChoice(10));
    await waitFor(() => expect(result.current.currentAnswer?.dirty).toBe(false));
    await act(async () => {
      result.current.goNext();
    });
    act(() => result.current.submit());
    const alert = Alert.alert as jest.Mock;
    const buttons = alert.mock.calls[0][2];
    await act(async () => {
      await buttons.find((button: { text: string }) => button.text === "سلّم الآن").onPress();
    });

    expect(mockAttemptQuery.refetch).toHaveBeenCalledTimes(1);
    expect(onOpenResult).toHaveBeenCalledTimes(1);
  });

  it("keeps the student on the screen with the server message when submitting fails", async () => {
    mockSubmit.mockRejectedValueOnce({ message: "انتهت صلاحية المحاولة." });
    const answered = readyAttempt({
      answers: [
        { question: 1, selected_choice: 10, text_answer: "" },
        { question: 2, text_answer: "ق = ك × ت" },
      ],
    });
    mockAttemptQuery = {
      data: answered,
      isLoading: false,
      isError: false,
      refetch: jest.fn().mockResolvedValue({ data: answered }),
    };
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    const { result, onOpenResult } = renderSolve();

    await act(async () => {
      result.current.submit();
    });

    await waitFor(() => expect(result.current.feedbackMessage).toBe("انتهت صلاحية المحاولة."));
    expect(alert).not.toHaveBeenCalled();
    expect(mockAttemptQuery.refetch).toHaveBeenCalledTimes(1);
    expect(result.current.phase).toBe("ready");
    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(onOpenResult).not.toHaveBeenCalled();
  });
});

describe("useQuizSolve auto-submit timer", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date("2026-12-21T10:00:00Z"));
  });

  const timedAttempt = () =>
    readyAttempt({
      quiz: { ...baseAttempt().quiz, time_limit_minutes: 1 },
    });

  it("counts down, auto-submits once at zero and includes the chosen answer", async () => {
    mockAttemptQuery = {
      data: timedAttempt(),
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    };
    const { result, onOpenResult } = renderSolve();

    expect(result.current.remainingSeconds).toBe(60);
    act(() => result.current.selectChoice(10));
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.currentAnswer).toMatchObject({ selected_choice: 10, dirty: false });

    act(() => {
      jest.advanceTimersByTime(15_000);
    });
    expect(result.current.remainingSeconds).toBe(45);
    expect(mockSubmit).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(45_000);
    });

    expect(result.current.remainingSeconds).toBe(0);
    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith({
      attemptId: 1,
      payload: { answers: [{ question: 1, selected_choice: 10 }] },
    });
    expect(onOpenResult).toHaveBeenCalledTimes(1);

    // No second auto-submit while the deadline keeps ticking.
    await act(async () => {
      jest.advanceTimersByTime(30_000);
    });
    expect(mockSubmit).toHaveBeenCalledTimes(1);
  });

  it("sends unanswered questions as an empty answer list when time runs out", async () => {
    mockAttemptQuery = {
      data: timedAttempt(),
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    };
    const { result, onOpenResult } = renderSolve();

    await act(async () => {
      jest.advanceTimersByTime(60_000);
    });

    expect(mockSubmit).toHaveBeenCalledWith({ attemptId: 1, payload: { answers: [] } });
    expect(onOpenResult).toHaveBeenCalledTimes(1);
    expect(result.current.remainingSeconds).toBe(0);
  });

  it("re-arms the timer after a failed auto-submit and retries on the next tick", async () => {
    mockAttemptQuery = {
      data: timedAttempt(),
      isLoading: false,
      isError: false,
      refetch: jest.fn().mockResolvedValue({ data: timedAttempt() }),
    };
    mockSubmit.mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce({});
    const { result, onOpenResult } = renderSolve();

    await act(async () => {
      jest.advanceTimersByTime(60_000);
    });
    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(result.current.feedbackMessage).toBe("network");
    expect(onOpenResult).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1_000);
    });
    expect(mockSubmit).toHaveBeenCalledTimes(2);
    expect(onOpenResult).toHaveBeenCalledTimes(1);
  });

  it("does not auto-submit an untimed attempt", async () => {
    const { result } = renderSolve();

    await act(async () => {
      jest.advanceTimersByTime(10 * 60_000);
    });

    expect(result.current.remainingSeconds).toBeNull();
    expect(mockSubmit).not.toHaveBeenCalled();
  });
});

describe("useQuizSolve abandon", () => {
  it("asks for confirmation, abandons and leaves through onAbandoned", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    const { result, onAbandoned } = renderSolve();

    act(() => result.current.abandon());
    const [title, , buttons] = alert.mock.calls[0];
    expect(title).toBe("إنهاء المحاولة");

    await act(async () => {
      await buttons?.find((button) => button.text === "إنهاء")?.onPress?.();
    });
    expect(mockAbandon).toHaveBeenCalledWith(1);
    expect(onAbandoned).toHaveBeenCalledTimes(1);
  });

  it("shows the fallback message when abandoning fails", async () => {
    jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    mockAbandon.mockRejectedValueOnce(new Error("offline"));
    const { result, onAbandoned } = renderSolve();

    act(() => result.current.abandon());
    const alert = Alert.alert as jest.Mock;
    const buttons = alert.mock.calls[0][2];
    await act(async () => {
      await buttons.find((button: { text: string }) => button.text === "إنهاء").onPress();
    });

    await waitFor(() => expect(result.current.feedbackMessage).toBe("تعذر إنهاء المحاولة الحالية."));
    expect(onAbandoned).not.toHaveBeenCalled();
  });
});
