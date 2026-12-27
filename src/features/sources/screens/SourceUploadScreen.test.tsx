import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SourceUploadScreen } from "./SourceUploadScreen";

const mockUpload = jest.fn();
const mockReplace = jest.fn();
const mockEnsureProject = jest.fn();
jest.mock("expo-document-picker", () => ({
  getDocumentAsync: async () => ({ canceled: false,
    assets: [{ name: "study.pdf", uri: "file:///cache/test.pdf", size: 256, mimeType: "application/pdf" }] }),
}));
jest.mock("../../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 1 }));
jest.mock("../api/sourcesQueries", () => ({
  useUploadStudentSourceMutation: () => ({ isPending: false, mutateAsync: mockUpload, reset: jest.fn() }),
}));
jest.mock("../api/sourceCollectionsQueries", () => ({
  useSourceCollectionQuery: () => ({ data: { id: 3, name: "test" } }),
  useSourceCollectionsQuery: () => ({}),
}));
jest.mock("../../subjects/api/subjectsQueries", () => ({ useUserSubjectsQuery: () => ({}) }));
jest.mock("../../projects/api/projectsQueries", () => ({
  useEnsureProjectMutation: () => ({
    isPending: false,
    mutateAsync: mockEnsureProject,
    reset: jest.fn(),
  }),
}));
jest.mock("../components", () => ({
  CollectionPicker: () => null,
  SourceUploadBox: ({ onPick }: { onPick: () => void }) =>
    jest.requireActual("react").createElement(jest.requireActual("react-native").Button, { title: "Pick", onPress: onPick }),
}));
jest.mock("../../../components/forms", () => ({ AppTextInput: jest.requireActual("react-native").TextInput }));
jest.mock("../../../components/layout", () => ({ AppShell: jest.requireActual("react-native").View }));
jest.mock("../../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppCard: rn.View, AppText: rn.Text, AppButton: rn.Button, AppIcon: () => null, AppErrorState: () => null };
});
jest.mock("../../../design", () => ({
  BaraqSectionHeader: () => null, useCoachMarkState: () => ({}),
  BaraqLiveProgressLine: () => null,
  BaraqCoachMark: jest.requireActual("react-native").View, BaraqFirstTimePulse: jest.requireActual("react-native").View,
}));

test("interrupted upload cannot navigate or silently submit again", async () => {
  mockEnsureProject.mockResolvedValue({ project: { public_id: "00000000-0000-4000-8000-000000000001" } });
  mockUpload.mockRejectedValueOnce(new Error("interrupted"));
  render(<SourceUploadScreen navigation={{ replace: mockReplace, navigate: jest.fn(), isFocused: () => true } as never}
    route={{ params: { collectionId: 3 } } as never} />);
  fireEvent.press(screen.getByText("Pick"));
  await screen.findByDisplayValue("study");
  fireEvent.press(screen.getByTestId("source-upload"));
  await screen.findByText("مراجعة المكتبة");
  fireEvent.press(screen.getByTestId("source-upload"));
  expect(mockUpload).toHaveBeenCalledTimes(1);
  expect(mockReplace).not.toHaveBeenCalled();
  mockUpload.mockResolvedValueOnce({ id: 7 });
  fireEvent.press(screen.getByText(/السماح بمحاولة أخرى/));
  fireEvent.press(screen.getByTestId("source-upload"));
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("CollectionDetails", { collectionId: 3 }));
  expect(mockUpload).toHaveBeenCalledTimes(2);
});

jest.mock("../../subscriptions/api/subscriptionsQueries", () => ({ useMySubscriptionQuery: () => ({}) }));
