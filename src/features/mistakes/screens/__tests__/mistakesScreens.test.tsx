import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Alert } from "react-native";

import { backendDataEnvelope, backendPageEnvelope } from "../../../../test/backendEnvelopes";
import { MistakesNotebookScreen } from "../MistakesNotebookScreen";
import { ReviewTodayScreen } from "../ReviewTodayScreen";

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockDelete = jest.fn();
jest.mock("../../../../services/api/apiClient", () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));
jest.mock("../../../../config/api", () => ({ apiRoute: (path: string) => `/api/v1/${path}` }));
jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../../subjects/api/subjectsQueries", () => ({
  useUserSubjectsQuery: () => ({ data: { results: [] } }),
}));

// The skeleton pulses forever, which would keep the Jest process alive after the run.
jest.mock("../../../../components/ui/AppSkeleton", () => ({ AppSkeleton: () => null }));

const navigation = { navigate: jest.fn() };
const future = new Date(Date.now() + 5 * 86_400_000).toISOString();
const entry = (id: number, extra: object = {}) => ({
  id, subject: 1, subject_name: "الأمراض", topic: "الالتهاب", question_text: `سؤال ${id}`,
  student_answer_text: "ج1", correct_answer_text: "الصحيحة", explanation: "شرح", category: "forgot",
  status: "active", box: 2, next_review_at: future, review_count: 1, last_reviewed_at: null, mastered_at: null,
  created_at: future, ...extra,
});

const clients: QueryClient[] = [];
afterEach(() => {
  clients.splice(0).forEach((client) => client.clear());
});

const renderWithClient = (ui: React.ReactElement) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: 0, gcTime: Infinity } } });
  clients.push(client);
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
};

const route = (url: string, handlers: Record<string, () => unknown>) => {
  const key = Object.keys(handlers).find((k) => url.includes(k));
  if (!key) throw new Error(`unrouted ${url}`);
  return Promise.resolve().then(handlers[key]);
};

beforeEach(() => {
  mockGet.mockReset();
  mockPost.mockReset();
  mockDelete.mockReset();
  navigation.navigate.mockReset();
});

describe("MistakesNotebookScreen", () => {
  const open = () => renderWithClient(<MistakesNotebookScreen navigation={navigation as never} route={{} as never} />);

  it("shows the empty state", async () => {
    mockGet.mockImplementation((url: string) =>
      route(url, { "review-queue": () => ({ data: backendDataEnvelope([]) }), "mistakes/": () => ({ data: backendPageEnvelope([]) }) }),
    );
    open();
    expect(await screen.findByText("دفتر أخطائك فارغ")).toBeTruthy();
  });

  it("shows an error with a working retry", async () => {
    let fail = true;
    mockGet.mockImplementation((url: string) =>
      route(url, {
        "review-queue": () => ({ data: backendDataEnvelope([]) }),
        "mistakes/": () => {
          if (fail) throw new Error("boom");
          return { data: backendPageEnvelope([entry(1)]) };
        },
      }),
    );
    open();
    expect(await screen.findByText("فشل تحميل دفتر الأخطاء")).toBeTruthy();
    fail = false;
    fireEvent.press(screen.getByText(/إعادة المحاولة|حاول مرة أخرى/));
    await waitFor(() => expect(screen.queryByText("فشل تحميل دفتر الأخطاء")).toBeNull());
  });

  it("lists entries, filters by status, and deletes only after confirmation", async () => {
    mockGet.mockImplementation((url: string) =>
      route(url, {
        "review-queue": () => ({ data: backendDataEnvelope([]) }),
        "mistakes/": () => ({ data: backendPageEnvelope([entry(1), entry(2)]) }),
      }),
    );
    mockDelete.mockResolvedValue({});
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    open();
    expect(await screen.findByText("سؤال 1")).toBeTruthy();
    expect(screen.getAllByText("بعد 5 أيام")).toHaveLength(2);
    expect(mockGet).toHaveBeenCalledWith("/api/v1/mistakes/", { params: { status: "active", page_size: 100 } });

    fireEvent.press(screen.getByText("متقنة"));
    await waitFor(() =>
      expect(mockGet).toHaveBeenCalledWith("/api/v1/mistakes/", { params: { status: "mastered", page_size: 100 } }),
    );

    fireEvent.press(await screen.findByTestId("mistake-delete-1"));
    expect(mockDelete).not.toHaveBeenCalled();
    const buttons = alert.mock.calls[0][2]!;
    buttons.find((b) => b.style === "destructive")!.onPress!();
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith("/api/v1/mistakes/1/"));
    alert.mockRestore();
  });
});

describe("ReviewTodayScreen", () => {
  const open = () => renderWithClient(<ReviewTodayScreen navigation={navigation as never} route={{} as never} />);
  const queue = [
    { kind: "mistake", mistake: entry(1), flashcard: null },
    { kind: "flashcard", mistake: null, flashcard: { summary: 9, summary_title: "ملخص", flashcard_index: 3, card: { front: "ما هو؟", back: "جواب البطاقة" }, next_review_at: null } },
  ];

  it("shows the done state when nothing is due", async () => {
    mockGet.mockResolvedValue({ data: backendDataEnvelope([]) });
    open();
    expect(await screen.findByText("لا شيء للمراجعة اليوم")).toBeTruthy();
  });

  it("shows an error with retry", async () => {
    mockGet.mockRejectedValueOnce(new Error("down")).mockResolvedValue({ data: backendDataEnvelope([]) });
    open();
    expect(await screen.findByText("فشل تحميل المراجعة")).toBeTruthy();
  });

  it("walks the queue: reveal, rate a mistake, rate a flashcard, then finish", async () => {
    mockGet.mockResolvedValue({ data: backendDataEnvelope(queue) });
    mockPost.mockImplementation((url: string) =>
      Promise.resolve({ data: backendDataEnvelope(url.includes("flashcards") ? { summary: 9, flashcard_index: 3, box: 1 } : entry(1, { box: 3 })) }),
    );
    open();
    expect(await screen.findByText("سؤال 1")).toBeTruthy();
    expect(screen.getByText("1 من 2")).toBeTruthy();
    expect(screen.queryByText("الصحيحة")).toBeNull();
    expect(screen.queryByTestId("review-good")).toBeNull();

    fireEvent.press(screen.getByTestId("review-reveal"));
    expect(screen.getByText("الصحيحة")).toBeTruthy();
    fireEvent.press(screen.getByTestId("review-good"));
    await waitFor(() => expect(mockPost).toHaveBeenCalledWith("/api/v1/mistakes/1/review/", { result: "good" }));

    expect(await screen.findByText("ما هو؟")).toBeTruthy();
    expect(screen.getByText("2 من 2")).toBeTruthy();
    expect(screen.queryByText("جواب البطاقة")).toBeNull();
    fireEvent.press(screen.getByTestId("review-reveal"));
    expect(screen.getByText("جواب البطاقة")).toBeTruthy();
    fireEvent.press(screen.getByTestId("review-again"));
    await waitFor(() =>
      expect(mockPost).toHaveBeenCalledWith("/api/v1/mistakes/flashcards/review/", { summary: 9, flashcard_index: 3, result: "again" }),
    );
    expect(await screen.findByText("أنهيت مراجعة اليوم")).toBeTruthy();
  });

  it("skips an entry the server says is already mastered (409) instead of getting stuck", async () => {
    mockGet.mockResolvedValue({ data: backendDataEnvelope([queue[0]]) });
    mockPost.mockRejectedValue({ isAxiosError: true, response: { status: 409, headers: {}, data: { detail: "This entry is already mastered." } } });
    open();
    fireEvent.press(await screen.findByTestId("review-reveal"));
    fireEvent.press(screen.getByTestId("review-hard"));
    expect(await screen.findByText("أنهيت مراجعة اليوم")).toBeTruthy();
    expect(screen.getByText(/متقنًا بالفعل/)).toBeTruthy();
  });

  it("keeps the card and shows a message when saving fails for another reason", async () => {
    mockGet.mockResolvedValue({ data: backendDataEnvelope([queue[0]]) });
    mockPost.mockRejectedValue(new Error("offline"));
    open();
    fireEvent.press(await screen.findByTestId("review-reveal"));
    fireEvent.press(screen.getByTestId("review-easy"));
    expect(await screen.findByText(/تعذّر حفظ المراجعة/)).toBeTruthy();
    expect(screen.getByText("سؤال 1")).toBeTruthy();
  });
});
