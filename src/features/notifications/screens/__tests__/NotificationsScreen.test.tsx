import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";

import { NotificationsScreen } from "../NotificationsScreen";

jest.mock("../NotificationPreferencesScreen", () => ({
  useActivityPreferences: () => ({ query: { data: undefined }, hidden: [], inAppEnabled: true }),
}));
const mockMarkRead = jest.fn();
const mockOpenResult = jest.fn();

jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../../aiJobs/utils/aiJobRouter", () => ({
  openAIResultReference: (...args: unknown[]) => mockOpenResult(...args),
}));
jest.mock("../../api/notificationsQueries", () => ({
  useNotificationsQuery: () => ({
    data: {
      results: [
        {
          id: 7,
          title: "اكتمل اختبارك",
          body: "اختبار قوانين نيوتن جاهز.",
          category: "ai_result",
          is_read: false,
          created_at: "2026-12-16T10:00:00Z",
          data: { result_type: "quiz", result_id: 2 },
        },
      ],
    },
    isLoading: false,
    isError: false,
    isRefetching: false,
    refetch: jest.fn(),
  }),
  useMarkNotificationReadMutation: () => ({ mutateAsync: mockMarkRead, isPending: false }),
  useMarkAllNotificationsReadMutation: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));

const navigation = { navigate: jest.fn() };

beforeEach(() => {
  mockMarkRead.mockReset();
  mockOpenResult.mockReset().mockReturnValue({ opened: true });
});

it("opens the result even when marking the notification as read fails", async () => {
  mockMarkRead.mockRejectedValue(new Error("network"));
  const screen = render(<NotificationsScreen navigation={navigation as never} route={{} as never} />);

  fireEvent.press(screen.getByText("اكتمل اختبارك"));

  await waitFor(() => expect(mockOpenResult).toHaveBeenCalledTimes(1));
});

it("marks the notification read and opens the result when everything works", async () => {
  mockMarkRead.mockResolvedValue(undefined);
  const screen = render(<NotificationsScreen navigation={navigation as never} route={{} as never} />);

  fireEvent.press(screen.getByText("اكتمل اختبارك"));

  await waitFor(() => expect(mockOpenResult).toHaveBeenCalledTimes(1));
  expect(mockMarkRead).toHaveBeenCalledWith(7);
});
