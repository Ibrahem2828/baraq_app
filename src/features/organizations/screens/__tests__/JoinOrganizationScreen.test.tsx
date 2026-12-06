import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { JoinOrganizationScreen } from "../JoinOrganizationScreen";

const mockPreview = jest.fn();
const mockConfirm = jest.fn();
const mockRefetch = jest.fn();
jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../api/organizationsApi", () => ({
  previewJoin: (...args: unknown[]) => mockPreview(...args),
  confirmJoin: (...args: unknown[]) => mockConfirm(...args),
  getMemberships: jest.fn(),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQuery: () => ({ isLoading: false, isError: false, data: { organizations: [], classes: [], join_requests: [] }, refetch: mockRefetch }),
}));
beforeEach(() => { mockPreview.mockReset(); mockConfirm.mockReset(); mockRefetch.mockReset(); });

it("previews a trimmed code before submitting one join request", async () => {
  mockPreview.mockResolvedValue({ organization: { name: "مدرسة اختبار", organization_type: "school" }, classroom: { name: "صف اختبار" } });
  let finish: (value: unknown) => void = () => undefined;
  mockConfirm.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  const screen = render(<JoinOrganizationScreen />);
  fireEvent.changeText(screen.getByLabelText("رمز الدعوة"), "  TESTCODE  ");
  fireEvent.press(screen.getByRole("button", { name: "مراجعة الدعوة" }));
  await waitFor(() => expect(screen.getByText("مدرسة اختبار")).toBeTruthy());
  expect(mockPreview).toHaveBeenCalledWith("TESTCODE");
  fireEvent.press(screen.getByRole("button", { name: "إرسال طلب الانضمام" }));
  fireEvent.press(screen.getByRole("button", { name: "إرسال طلب الانضمام" }));
  expect(mockConfirm).toHaveBeenCalledTimes(1);
  expect(mockConfirm).toHaveBeenCalledWith("TESTCODE");
  await act(async () => finish({ public_id: "1", status: "pending" }));
  await waitFor(() => expect(screen.getByText("أُرسل طلب الانضمام. ستظهر العضوية بعد الموافقة.")).toBeTruthy());
  expect(mockRefetch).toHaveBeenCalled();
});

it("retains the invitation code when preview fails", async () => {
  mockPreview.mockRejectedValue({ code: "NETWORK", message: "تحقّق من الشبكة ثم أعد المحاولة." });
  const screen = render(<JoinOrganizationScreen />);
  fireEvent.changeText(screen.getByLabelText("رمز الدعوة"), "TESTCODE");
  fireEvent.press(screen.getByRole("button", { name: "مراجعة الدعوة" }));
  await waitFor(() => expect(screen.getByText("تحقّق من الشبكة ثم أعد المحاولة.")).toBeTruthy());
  expect(screen.getByLabelText("رمز الدعوة").props.value).toBe("TESTCODE");
  expect(mockConfirm).not.toHaveBeenCalled();
});
