import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";

import { AITaskFormScreen } from "../AITaskFormScreen";

const mockCreate = jest.fn();
const mockEnsure = jest.fn();
const sources = [
  { id: 7, title: "ملف الفيزياء", subject: 4, subject_name: "الفيزياء", status: "ready" },
  { id: 8, title: "ملف الكيمياء", subject: 5, subject_name: "الكيمياء", status: "uploaded" },
  { id: 9, title: "قيد المعالجة", subject: 5, subject_name: "الكيمياء", status: "processing" },
  { id: 10, title: "ملف فاشل", subject: 5, subject_name: "الكيمياء", status: "failed" },
];

// These cases exercise the shared task form for every assistant it supports.
// The V1 roster restriction (Khulasa + Khuta only) is enforced by featureFlags and covered in roster.test.ts.
jest.mock("../../../../config/featureFlags", () => ({ isCharacterAvailable: () => true }));
jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../api/aiJobsQueries", () => ({
  useCreateAIJobMutation: () => ({ mutateAsync: (...args: unknown[]) => mockCreate(...args), isPending: false }),
}));
jest.mock("../../../projects/api/projectsQueries", () => ({
  useEnsureProjectMutation: () => ({ mutateAsync: (...args: unknown[]) => mockEnsure(...args), isPending: false }),
}));
jest.mock("../../../sources/api/sourcesQueries", () => ({
  useStudentSourcesQuery: () => ({ data: { results: sources }, isLoading: false, isError: false, refetch: jest.fn() }),
}));
jest.mock("../../../sources/api/sourceCollectionsQueries", () => ({
  useSourceCollectionQuery: () => ({ data: undefined }),
}));
jest.mock("../../../subjects/api/subjectsQueries", () => ({
  useUserSubjectsQuery: () => ({
    data: { results: [{ subject: { id: 4, name: "الفيزياء" } }, { subject: { id: 5, name: "الكيمياء" } }] },
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
}));

const navigation = { replace: jest.fn(), navigate: jest.fn(), setOptions: jest.fn() };
const renderForm = (params: { character: "fahes" | "khota" | "rasheed"; sourceId?: number; collectionId?: number }) =>
  render(
    <AITaskFormScreen
      navigation={navigation as never}
      route={{ key: "k", name: "AITaskForm", params } as never}
    />,
  );

beforeEach(() => {
  mockCreate.mockReset();
  mockEnsure.mockReset();
  navigation.replace.mockReset();
  navigation.navigate.mockReset();
});

it("does not send anything when Fahes has no file chosen, and says why", async () => {
  const screen = renderForm({ character: "fahes" });
  fireEvent.press(screen.getByRole("button", { name: "أنشئ الاختبار" }));
  await waitFor(() => expect(screen.getByText("اختر ملفًا واحدًا على الأقل لنبني منه الاختبار.")).toBeTruthy());
  expect(mockCreate).not.toHaveBeenCalled();
});

it("sends one request for a preselected file even when the button is pressed twice", async () => {
  let finish: (value: unknown) => void = () => undefined;
  mockCreate.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  const screen = renderForm({ character: "fahes", sourceId: 7 });

  fireEvent.press(screen.getByRole("button", { name: "أنشئ الاختبار" }));
  fireEvent.press(screen.getByRole("button", { name: "أنشئ الاختبار" }));

  expect(mockCreate).toHaveBeenCalledTimes(1);
  expect(mockCreate).toHaveBeenCalledWith({
    task_type: "fahes_generate_quiz",
    source: 7,
    subject: 4,
    input: { question_count: 10, question_types: ["mcq", "true_false"] },
  });
  expect(mockEnsure).not.toHaveBeenCalled();

  await act(async () => finish({ public_id: "job-1" }));
  expect(navigation.replace).toHaveBeenCalledWith("AIJobProgress", { jobId: "job-1", label: "اختبار من ملفاتك" });
});

it("lists uploaded and ready files but not ones still processing or failed", () => {
  const screen = renderForm({ character: "fahes" });
  expect(screen.getByRole("checkbox", { name: "ملف الفيزياء" })).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: "ملف الكيمياء" })).toBeTruthy();
  expect(screen.queryByRole("checkbox", { name: "قيد المعالجة" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "ملف فاشل" })).toBeNull();
});

it("sends several chosen files as source_ids", async () => {
  mockCreate.mockResolvedValue({ public_id: "job-2" });
  const screen = renderForm({ character: "fahes", sourceId: 7 });
  fireEvent.press(screen.getByRole("checkbox", { name: "ملف الكيمياء" }));
  fireEvent.press(screen.getByRole("button", { name: "أنشئ الاختبار" }));
  await waitFor(() => expect(mockCreate).toHaveBeenCalled());
  const payload = mockCreate.mock.calls[0][0];
  expect(payload.source_ids).toEqual([7, 8]);
  expect(payload.source).toBeUndefined();
});

it("asks for a subject before a plan and then finds the project for it", async () => {
  mockEnsure.mockResolvedValue({ project: { public_id: "proj-1" }, created: false });
  mockCreate.mockResolvedValue({ public_id: "job-3" });
  const screen = renderForm({ character: "khota" });

  fireEvent.press(screen.getByRole("button", { name: "أنشئ الخطة" }));
  await waitFor(() => expect(screen.getByText("اختر المادة أولًا.")).toBeTruthy());
  expect(mockEnsure).not.toHaveBeenCalled();
  expect(mockCreate).not.toHaveBeenCalled();

  fireEvent.press(screen.getByRole("radio", { name: "الكيمياء" }));
  fireEvent.press(screen.getByRole("button", { name: "أنشئ الخطة" }));
  await waitFor(() => expect(mockCreate).toHaveBeenCalled());

  expect(mockEnsure).toHaveBeenCalledWith({ id: 5, name: "الكيمياء" });
  const payload = mockCreate.mock.calls[0][0];
  expect(payload).toMatchObject({ task_type: "khota_generate_plan", subject: 5, project: "proj-1" });
  expect(payload.source).toBeUndefined();
  expect(payload.input.daily_available_minutes).toBe(60);
});

it("keeps the form and shows the server message when the request is rejected", async () => {
  mockCreate.mockRejectedValue(new Error("لا يوجد رصيد كافٍ."));
  const screen = renderForm({ character: "fahes", sourceId: 7 });
  fireEvent.press(screen.getByRole("button", { name: "أنشئ الاختبار" }));
  await waitFor(() => expect(screen.getByText("لا يوجد رصيد كافٍ.")).toBeTruthy());
  expect(navigation.replace).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole("button", { name: "أنشئ الاختبار" }));
  await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(2));
});
