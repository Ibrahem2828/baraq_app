import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";

import { ForgotPasswordScreen } from "../ForgotPasswordScreen";

const mockMutateAsync = jest.fn();
jest.mock("../../api/authQueries", () => ({
  usePasswordResetRequestMutation: () => ({ mutateAsync: mockMutateAsync, isPending: false }),
}));

const renderScreen = () => render(
  <ForgotPasswordScreen navigation={{ navigate: jest.fn() } as never} route={{} as never} />,
);

beforeEach(() => mockMutateAsync.mockReset());

it("rejects an invalid email locally without sending a request", () => {
  const { getByLabelText, getByText } = renderScreen();
  fireEvent.changeText(getByLabelText("البريد الإلكتروني"), "invalid-email");
  fireEvent.press(getByText("إرسال التعليمات"));
  expect(getByText("أدخل بريدًا إلكترونيًا صالحًا.")).toBeTruthy();
  expect(mockMutateAsync).not.toHaveBeenCalled();
});

it("normalizes the address and ignores repeated taps while the request is pending", async () => {
  let finish: (value: unknown) => void = () => undefined;
  mockMutateAsync.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
  const { getByLabelText, getByText } = renderScreen();
  fireEvent.changeText(getByLabelText("البريد الإلكتروني"), " Student@Example.com ");
  fireEvent.press(getByText("إرسال التعليمات"));
  fireEvent.press(getByText("إرسال التعليمات"));
  expect(mockMutateAsync).toHaveBeenCalledTimes(1);
  expect(mockMutateAsync).toHaveBeenCalledWith({ email: "student@example.com" });
  await act(async () => finish({}));
  await waitFor(() => expect(getByText("إذا كان الحساب موجودًا، أُرسلت تعليمات الاستعادة إلى بريدك.")).toBeTruthy());
});

it("clears an offline error when the user edits the address", async () => {
  mockMutateAsync.mockRejectedValue({ code: "NETWORK", message: "تعذر الاتصال بالإنترنت." });
  const { getByLabelText, getByText, queryByText } = renderScreen();
  fireEvent.changeText(getByLabelText("البريد الإلكتروني"), "student@example.com");
  fireEvent.press(getByText("إرسال التعليمات"));
  await waitFor(() => expect(getByText("تعذّر الاتصال. تحقّق من الإنترنت ثم أعد المحاولة.")).toBeTruthy());
  fireEvent.changeText(getByLabelText("البريد الإلكتروني"), "other@example.com");
  expect(queryByText("تعذّر الاتصال. تحقّق من الإنترنت ثم أعد المحاولة.")).toBeNull();
});
