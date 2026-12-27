import React from "react";
import { AppState } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { apiClient } from "../../../services/api/apiClient";
import { FocusSession, MinutesSlider } from "./Controls";

jest.mock("../../../services/api/apiClient", () => ({
  apiClient: { post: jest.fn(), patch: jest.fn(), get: jest.fn() },
}));
jest.mock("../../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppCard: rn.View, AppText: rn.Text, AppButton: rn.Button, AppProgressBar: () => null };
});
jest.mock("../../../components/forms", () => ({ AppTextInput: () => null }));
jest.mock("../../../hooks/useAppTheme", () => ({
  useAppTheme: () => ({ colors: { surface: { border: "#aaa" }, brand: { primary: "#123" } } }),
}));
jest.mock("../../../theme", () => ({ spacing: { md: 8, xs: 4 } }));
jest.mock("../../../config/rtl", () => ({
  getIsRTL: () => true,
  getDirectionalAlignSelf: (reverse: boolean) => (reverse ? "flex-end" : "flex-start"),
}));

afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

test("slider and Pomodoro use no API and resume by deadline", () => {
  jest.useFakeTimers();
  jest.setSystemTime(1000000);
  let foreground: () => void = () => undefined;
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, handler) => {
    foreground = () => (handler as (v: string) => void)("active");
    return { remove: jest.fn() };
  });
  const change = jest.fn();
  const view = render(<><FocusSession /><MinutesSlider value={60} change={change} /></>);
  const slider = screen.getByLabelText("دقائق الدراسة اليومية");
  fireEvent(slider, "layout", { nativeEvent: { layout: { width: 100 } } });
  fireEvent(slider, "responderGrant", { nativeEvent: { locationX: 100 } });
  expect(change).toHaveBeenCalledWith(15);
  fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(change).toHaveBeenCalledWith(65);
  fireEvent.press(screen.getByText("ابدأ"));
  act(() => { jest.setSystemTime(1600000); foreground(); });
  expect(screen.getByText("15:00")).toBeTruthy();
  fireEvent.press(screen.getByText("إيقاف مؤقت"));
  act(() => { jest.setSystemTime(1800000); });
  expect(screen.getByText("15:00")).toBeTruthy();
  fireEvent.press(screen.getByText("متابعة"));
  act(() => { jest.setSystemTime(2800000); foreground(); });
  expect(screen.getByText("00:00")).toBeTruthy();
  fireEvent.press(screen.getByText("استراحة ٥ دقائق"));
  expect(screen.getByText("05:00")).toBeTruthy();
  for (const fn of [apiClient.get, apiClient.post, apiClient.patch]) expect(fn).not.toHaveBeenCalled();
  view.unmount();
});
