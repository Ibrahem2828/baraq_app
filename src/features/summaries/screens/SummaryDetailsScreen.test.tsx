import React from "react";
import { Alert, Share } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SummaryDetailsScreen } from "./SummaryDetailsScreen";

const mockGet = jest.fn();
const mockList = jest.fn();
const mockCreate = jest.fn();
const mockNavigate = jest.fn();
const mockJobId = "11111111-1111-4111-b111-111111111111";
const otherJobId = "22222222-2222-4222-b222-222222222222";
jest.mock("../../aiJobs/api/aiJobsApi", () => ({
  getAIJob: (...args: unknown[]) => mockGet(...args),
  createAIJob: (...args: unknown[]) => mockCreate(...args),
  listAIJobs: (...args: unknown[]) => mockList(...args),
}));
jest.mock("../api/summariesQueries", () => ({
  useSummaryQuery: () => ({ isSuccess: true, data: {
    id: 15, title: "توازن", source: 4, detailed_summary: "شرح · Balance",
    key_points: [{ text: "نقطة", source_id: 4, page: 3 }], review_questions: [],
  } }),
}));
jest.mock("../../sources/api/sourceCollectionsQueries", () => ({ useSourceCollectionSourcesQuery: () => ({}) }));
jest.mock("../../../store/authStore", () => {
  const state = { isAuthenticated: true, user: { id: 7 } };
  const useAuthStore = (selector: (value: typeof state) => unknown) => selector(state);
  useAuthStore.getState = () => state;
  return { useAuthStore };
});
jest.mock("../../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 0 }));
jest.mock("../../../assets/assets", () => ({ assets: {} }));
jest.mock("../../../components/layout", () => ({ AppShell: jest.requireActual("react-native").View }));
jest.mock("../../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppCard: rn.View, AppText: rn.Text, AppIcon: () => null, AppButton: rn.Button };
});
jest.mock("../../../design/components", () => ({ BaraqSectionHeader: () => null }));
jest.mock("../../studyPlans/local/OfflineShelf", () => ({ SaveOffline: () => null, useRemoveDeniedCopy: () => undefined }));
jest.mock("../StudyDeck", () => ({
  StudyDeck: ({ cards }: { cards: { front: string }[] }) => cards.length ?
    jest.requireActual("react").createElement(jest.requireActual("react-native").Text, null, cards[0].front) : null,
}));
// The rating card itself is covered by AIJobFeedback.test.tsx; here only its placement matters.
jest.mock("../../aiJobs/components", () => ({
  AIJobFeedback: ({ publicId, kind }: { publicId: string; kind?: string }) =>
    jest.requireActual("react").createElement(jest.requireActual("react-native").Text, null, `rating:${kind}:${publicId}`),
}));
jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn() }));

const job = (overrides: Record<string, unknown> = {}) => ({
  public_id: mockJobId,
  character: "kholasa",
  status: "completed",
  result_type: "summary",
  result_id: "15",
  result_payload: { flashcards: [{ front: "Review", back: "Answer" }] },
  ...overrides,
});

const clients: QueryClient[] = [];
const renderScreen = (params: { summaryId: number; jobId?: string; rescue?: boolean }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  clients.push(client);
  render(
    <QueryClientProvider client={client}>
      <SummaryDetailsScreen navigation={{ navigate: mockNavigate } as never} route={{ params } as never} />
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  mockGet.mockReset();
  mockList.mockReset();
  mockCreate.mockReset();
  mockNavigate.mockReset();
});

afterEach(() => {
  clients.splice(0).forEach((client) => client.clear());
  jest.restoreAllMocks();
});

test("opens stored cards, checks the source, asks before sharing and passes only context to Khuta", async () => {
  const share = jest.spyOn(Share, "share");
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  mockGet.mockResolvedValue(job());
  renderScreen({ summaryId: 15, jobId: mockJobId });
  expect(await screen.findByText("Review")).toBeTruthy();
  expect(mockGet).toHaveBeenCalledWith(mockJobId);
  expect(mockList).not.toHaveBeenCalled();
  // The summary can be rated where it is read, but only through the verified completed job.
  expect(await screen.findByText(`rating:summary:${mockJobId}`)).toBeTruthy();
  fireEvent.press(screen.getByText("عرض المصدر · ص 3"));
  expect(mockNavigate).toHaveBeenCalledWith("SourceDetails", { sourceId: 4 });
  fireEvent.press(screen.getByText("مشاركة"));
  expect(alert).toHaveBeenCalledTimes(1);
  expect(share).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText("متابعة الدراسة مع خُطى"));
  expect(mockNavigate).toHaveBeenCalledWith("SourceUse", { sourceId: 4, assistant: "khota", summaryId: 15 });
  expect(mockCreate).not.toHaveBeenCalled();
});

test("falls back to the newest jobs to find the linked job, then loads its cards and rating", async () => {
  mockList.mockResolvedValue([
    job({ public_id: otherJobId, result_id: "99" }),
    job(),
  ]);
  mockGet.mockResolvedValue(job());
  renderScreen({ summaryId: 15 });

  expect(await screen.findByText("Review")).toBeTruthy();
  expect(mockList).toHaveBeenCalledWith({ page: "1", page_size: "20", ordering: "-created_at" });
  expect(mockGet).toHaveBeenCalledWith(mockJobId);
  expect(await screen.findByText(`rating:summary:${mockJobId}`)).toBeTruthy();
  expect(screen.queryByText("للبطاقات الأقدم، افتح النتيجة من سجلّ خلاصة.")).toBeNull();
});

test("shows no rating card or cards when the job list has no matching job", async () => {
  mockList.mockResolvedValue([job({ character: "khota" }), job({ result_type: "study_plan" })]);
  renderScreen({ summaryId: 15 });

  expect(await screen.findByText("للبطاقات الأقدم، افتح النتيجة من سجلّ خلاصة.")).toBeTruthy();
  expect(mockGet).not.toHaveBeenCalled();
  expect(screen.queryByText(/rating:summary:/)).toBeNull();
  expect(screen.queryByText("Review")).toBeNull();
});

test("shows no rating card when the route hint points at a job for another result", async () => {
  mockGet.mockResolvedValue(job({ result_id: "16" }));
  renderScreen({ summaryId: 15, jobId: mockJobId });

  await waitFor(() => expect(mockGet).toHaveBeenCalledWith(mockJobId));
  await waitFor(() => expect(screen.queryByText("جارٍ جلب البطاقات المحفوظة…")).toBeNull());
  expect(screen.queryByText(/rating:summary:/)).toBeNull();
  expect(screen.queryByText("Review")).toBeNull();
  expect(mockList).not.toHaveBeenCalled();
});
