import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { StudyPlanDetail } from "../types";
import { Planner } from "./Planner";

const mockRead = jest.fn();
const mockPatch = jest.fn();
const mockCreate = jest.fn();
const mockConnection = { isConnected: false, isInternetReachable: false };
jest.mock("@react-native-community/netinfo", () => ({ useNetInfo: () => mockConnection }));
jest.mock("../../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 1 }));
jest.mock("../../aiJobs/api/aiJobsApi", () => ({ createAIJob: (...args: unknown[]) => mockCreate(...args) }));
jest.mock("../api/studyPlansApi", () => ({ getStudyPlanDetailApi: (id: number) => mockRead(id) }));
jest.mock("../api/studyPlansQueries", () => ({
  useUpdateStudyTaskMutation: () => ({ mutateAsync: mockPatch, isPending: false }),
}));
jest.mock("../../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppCard: rn.View, AppText: rn.Text, AppButton: rn.Button, AppProgressBar: () => null };
});
jest.mock("../../../components/forms", () => ({ AppTextInput: jest.requireActual("react-native").TextInput }));
jest.mock("../../../theme", () => ({ spacing: { md: 8 } }));
jest.mock("./Controls", () => ({
  useToday: () => "2026-12-20", ExamFields: () => null, MinutesSlider: () => null,
}));
jest.mock("./schedule", () => ({
  ...jest.requireActual("./schedule"), localDay: () => "2026-12-20",
}));

test("offline preview, reconnect without replay, stale refusal, explicit single update", async () => {
  const plan = {
    id: 12, start_date: "2026-12-20", end_date: "2026-12-22", status: "active",
    daily_study_minutes: 30, updated_at: "v1",
    tasks: [{ id: 4, title: "علوم", priority: "high", status: "pending", order: 1,
      estimated_minutes: 20, task_date: "2026-12-20" }],
  } as unknown as StudyPlanDetail;
  const draw = () => <Planner plan={plan} blocked={false} onBusy={() => true} />;
  const view = render(draw());
  fireEvent.press(screen.getByText(/علوم · 2026-12-20/));
  fireEvent.press(screen.getByText("تأجيل إلى أول يوم متاح"));
  fireEvent.press(screen.getByText("حفظ الموعد"));
  expect(mockRead).not.toHaveBeenCalled();
  mockConnection.isConnected = mockConnection.isInternetReachable = true;
  view.rerender(draw());
  expect(mockPatch).not.toHaveBeenCalled();
  mockRead.mockResolvedValueOnce({ ...plan, updated_at: "v2" }).mockResolvedValue(plan);
  fireEvent.press(screen.getByText("حفظ الموعد"));
  await waitFor(() => expect(screen.getByText(/تغيّرت الخطة/)).toBeTruthy());
  expect(mockPatch).not.toHaveBeenCalled();
  mockPatch.mockResolvedValue({ id: 4, task_date: "2026-12-21", order: 1 });
  fireEvent.press(screen.getByText("حفظ الموعد"));
  fireEvent.press(screen.getByText("حفظ الموعد"));
  await waitFor(() => expect(screen.getByText(/حُفظ موعد المهمة/)).toBeTruthy());
  expect(mockPatch).toHaveBeenCalledTimes(1);
  expect(mockPatch).toHaveBeenCalledWith({
    taskId: 4, planId: 12, payload: { task_date: "2026-12-21", order: 1 },
  });
  expect(mockCreate).not.toHaveBeenCalled();
});
