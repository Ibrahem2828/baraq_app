import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Conversation } from "./Conversation";

const mockCreate = jest.fn();
const mockNavigate = jest.fn();
jest.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: { rows: [], more: false }, isSuccess: true }) }));
jest.mock("@react-navigation/native", () => ({ useIsFocused: () => true }));
jest.mock("@react-native-community/netinfo", () => ({ useNetInfo: () => ({ isConnected: true }) }));
jest.mock("../../store/authStore", () => ({
  useAuthStore: Object.assign(() => 3, { getState: () => ({ user: { id: 3 }, isAuthenticated: true }) }),
}));
jest.mock("../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 1 }));
jest.mock("../../config/featureFlags", () => ({ isCharacterAvailable: () => true }));
jest.mock("../../hooks/useAppTheme", () => ({
  useAppTheme: () => ({ colors: { surface: { border: "#262C46" }, characters: { khota: "#E0725F" } } }),
}));
jest.mock("../../theme", () => ({ spacing: { sm: 4, md: 8, lg: 12 } }));
jest.mock("../subjects/api/subjectsQueries", () => ({
  useUserSubjectsQuery: () => ({ data: { results: [{ subject: { id: 7, name: "علوم" } }] } }),
}));
jest.mock("../aiJobs/api/aiJobsQueries", () => ({
  useCreateAIJobMutation: () => ({ isPending: false, mutateAsync: mockCreate }),
}));
jest.mock("../aiJobs/api/aiJobsApi", () => ({ listAIJobPage: jest.fn() }));
jest.mock("../aiJobs/components/AIJobStatusCard", () => ({ aiJobStatusLabel: jest.fn() }));
jest.mock("../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppCard: rn.View, AppText: rn.Text, AppButton: rn.Button, AppLoading: () => null };
});
jest.mock("../../components/forms", () => ({ AppTextInput: jest.requireActual("react-native").TextInput }));
test("summary handoff and date edits do not generate, duplicate explicit send creates only one request", async () => {
  mockCreate.mockResolvedValue({ character: "khota", source: 4, public_id: "00000000-0000-4000-8000-000000000001" });
  const open = jest.fn();
  render(<Conversation initial="khota" summaryId={15}
    navigation={{ navigate: mockNavigate, push: open, isFocused: () => true } as never}
    target={{ kind: "source", id: 4, ready: true,
      capabilities: { khota: { available: true, actions: ["create_study_plan"], message: "" } } }} />);
  fireEvent.press(screen.getByText("لديّ ١٥ دقيقة"));
  expect(open).toHaveBeenCalledWith("TodayTasks", { quick: true });
  fireEvent.press(screen.getByText("علوم"));
  const exam = screen.getByPlaceholderText("YYYY-MM-DD");
  fireEvent.changeText(exam, "2026-02-30");
  fireEvent.press(screen.getByTestId("assistant-send"));
  expect(mockCreate).not.toHaveBeenCalled();
  fireEvent.changeText(exam, "");
  expect(mockCreate).not.toHaveBeenCalled();
  await act(async () => {
    fireEvent.press(screen.getByTestId("assistant-send"));
    fireEvent.press(screen.getByTestId("assistant-send"));
  });
  await waitFor(() => expect(mockNavigate).toHaveBeenCalledTimes(1));
  expect(mockCreate).toHaveBeenCalledTimes(1);
  expect(mockCreate.mock.calls[0][0]).toMatchObject({ task_type: "khota_generate_plan", subject: 7, source: 4 });
  expect(mockCreate.mock.calls[0][0].input).not.toHaveProperty("summary_id");
});
