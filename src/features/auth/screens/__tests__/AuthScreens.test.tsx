import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { LoginScreen } from "../LoginScreen";
import { RegisterScreen } from "../RegisterScreen";

const mockLogin = jest.fn();
const mockRegister = jest.fn();
jest.mock("../../../../hooks/useAuth", () => ({
  useAuth: () => ({ login: mockLogin, register: mockRegister, isLoading: false }),
}));
const navigation = { navigate: jest.fn(), replace: jest.fn() } as never;
beforeEach(() => { mockLogin.mockReset(); mockRegister.mockReset(); });

it("prevents duplicate sign-in requests and keeps the entered values on failure", async () => {
  let fail: (reason: unknown) => void = () => undefined;
  mockLogin.mockReturnValue(new Promise((_, reject) => { fail = reject; }));
  const screen = render(<LoginScreen navigation={navigation} route={{} as never} />);
  fireEvent.changeText(screen.getByLabelText("البريد الإلكتروني"), "qa@example.test");
  fireEvent.changeText(screen.getByLabelText("كلمة المرور"), "LocalTest123");
  fireEvent.press(screen.getByRole("button", { name: "تسجيل الدخول" }));
  fireEvent.press(screen.getByRole("button", { name: "تسجيل الدخول" }));
  await waitFor(() => expect(mockLogin).toHaveBeenCalledTimes(1));
  await act(async () => fail({ code: "NETWORK", message: "تحقّق من الشبكة ثم أعد المحاولة." }));
  await waitFor(() => expect(screen.getByText("تعذّر الاتصال. تحقّق من الإنترنت ثم أعد المحاولة.")).toBeTruthy());
  expect(screen.getByLabelText("البريد الإلكتروني").props.value).toBe("qa@example.test");
  fireEvent.changeText(screen.getByLabelText("البريد الإلكتروني"), "new@example.test");
  expect(screen.queryByText("تعذّر الاتصال. تحقّق من الإنترنت ثم أعد المحاولة.")).toBeNull();
});

it("explains an existing account and permits another registration attempt", async () => {
  mockRegister.mockRejectedValue({ code: "CONFLICT", message: "Conflict" });
  const screen = render(<RegisterScreen navigation={navigation} route={{} as never} />);
  fireEvent.changeText(screen.getByLabelText("الاسم الكامل"), "Test User");
  fireEvent.changeText(screen.getByLabelText("البريد الإلكتروني"), "qa@example.test");
  fireEvent.changeText(screen.getByLabelText("كلمة المرور"), "LocalTest123");
  fireEvent.changeText(screen.getByLabelText("تأكيد كلمة المرور"), "LocalTest123");
  fireEvent.press(screen.getByRole("button", { name: "إنشاء الحساب" }));
  expect(await screen.findByText("يرجى الموافقة على الشروط وسياسة الخصوصية للمتابعة.")).toBeTruthy();
  expect(mockRegister).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole("checkbox"));
  fireEvent.press(screen.getByRole("button", { name: "إنشاء الحساب" }));
  await waitFor(() => expect(screen.getByText("تعذّر إنشاء الحساب. راجع البيانات أو جرّب استعادة كلمة المرور.")).toBeTruthy());
  fireEvent.press(screen.getByRole("button", { name: "إنشاء الحساب" }));
  await waitFor(() => expect(mockRegister).toHaveBeenCalledTimes(2));
});

it("opens SMS verification with the masked destination returned by registration", async () => {
  const replace = jest.fn();
  mockRegister.mockResolvedValue({
    verification_required: true,
    email: "qa@example.test",
    verification_channel: "sms",
    phone_last_digits: "4567",
    resend_after_seconds: 48,
  });
  const screen = render(<RegisterScreen navigation={{ replace } as never} route={{} as never} />);
  fireEvent.changeText(screen.getByLabelText("الاسم الكامل"), "Test User");
  fireEvent.changeText(screen.getByLabelText("البريد الإلكتروني"), "qa@example.test");
  fireEvent.changeText(screen.getByLabelText("رقم الهاتف"), "٠٩٩١٢٣٤٥٦٧");
  fireEvent.changeText(screen.getByLabelText("كلمة المرور"), "LocalTest123");
  fireEvent.changeText(screen.getByLabelText("تأكيد كلمة المرور"), "LocalTest123");
  fireEvent.press(screen.getByRole("checkbox"));
  fireEvent.press(screen.getByRole("button", { name: "إنشاء الحساب" }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith("VerifyEmail", {
    email: "qa@example.test",
    channel: "sms",
    phoneLastDigits: "4567",
    resendAfter: 48,
  }));
  expect(mockRegister).toHaveBeenCalledWith(expect.objectContaining({ phone_number: "0991234567" }));
});
