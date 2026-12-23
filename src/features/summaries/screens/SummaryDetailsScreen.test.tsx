import React from "react";
import { Alert, Share } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SummaryDetailsScreen } from "./SummaryDetailsScreen";

const mockGet = jest.fn();
const mockCreate = jest.fn();
const mockNavigate = jest.fn();
const mockJobId = "11111111-1111-4111-b111-111111111111";
jest.mock("../../aiJobs/api/aiJobsApi", () => ({
  getAIJob: (...args: unknown[]) => mockGet(...args),
  createAIJob: (...args: unknown[]) => mockCreate(...args),
  listAIJobs: jest.fn(),
}));
jest.mock("../api/summariesQueries", () => ({
  useSummaryQuery: () => ({ isSuccess: true, data: {
    id: 15, title: "توازن", source: 4, detailed_summary: "شرح · Balance",
    key_points: [{ text: "نقطة", source_id: 4, page: 3 }], review_questions: [],
  } }),
}));
jest.mock("../../sources/api/sourceCollectionsQueries", () => ({ useSourceCollectionSourcesQuery: () => ({}) }));
jest.mock("../../../store/authStore", () => ({ useAuthStore: () => 7 }));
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

test("opens stored cards, checks the source, asks before sharing and passes only context to Khuta", async () => {
  const share = jest.spyOn(Share, "share");
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  mockGet.mockResolvedValue({ public_id: mockJobId, character: "kholasa", status: "completed",
    result_type: "summary", result_id: "15", result_payload: { flashcards: [{ front: "Review", back: "Answer" }] } });
  const view = render(<QueryClientProvider client={client}>
    <SummaryDetailsScreen navigation={{ navigate: mockNavigate } as never}
      route={{ params: { summaryId: 15, jobId: mockJobId } } as never} />
  </QueryClientProvider>);
  expect(await screen.findByText("Review")).toBeTruthy();
  expect(mockGet).toHaveBeenCalledWith(mockJobId);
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
  view.unmount();
  client.clear();
  jest.restoreAllMocks();
});
