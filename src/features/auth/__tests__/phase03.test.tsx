import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { VerifyEmailScreen } from "../screens/VerifyEmailScreen";
import { RegisterScreen } from "../screens/RegisterScreen";
import { ForgotPasswordScreen } from "../screens/ForgotPasswordScreen";
import { ResetPasswordScreen } from "../screens/ResetPasswordScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { ProfileSetupScreen } from "../../profile/screens/ProfileSetupScreen";

const mockLogin = jest.fn();
const mockRegister = jest.fn();
const mockVerify = jest.fn();
const mockResend = jest.fn();
const mockRequest = jest.fn();
const mockReset = jest.fn();
const mockSetup = jest.fn();
const mockClearSubjects = jest.fn();
const mockNavigation = { replace: jest.fn(), navigate: jest.fn(), reset: jest.fn(), isFocused: () => true };
function renderScreen<P extends object>(Component: React.ComponentType<P>, params = {}) {
  const props = { navigation: mockNavigation, route: { params } } as unknown as P;
  return render(<Component {...props} />);
}
const email = "student@example.com";

jest.mock("../../../hooks/useAuth", () => ({
  useAuth: () => ({ login: mockLogin, register: mockRegister, verifyEmail: mockVerify, isLoading: false }),
}));
jest.mock("../api/authQueries", () => ({
  useResendEmailOTPMutation: () => ({ mutateAsync: mockResend, isPending: false }),
  usePasswordResetRequestMutation: () => ({ mutateAsync: mockRequest, isPending: false }),
  usePasswordResetConfirmMutation: () => ({ mutateAsync: mockReset, isPending: false }),
}));
jest.mock("../../profile/api/profileQueries", () => ({
  useEducationStagesQuery: () => ({ data: [
    { id: 1, name: "الجامعة", faculty: "" },
    { id: 11, name: "طب - السنة 1", faculty: "medicine", study_year: 1 },
    { id: 13, name: "طب - السنة 3", faculty: "medicine", study_year: 3 },
    { id: 21, name: "صيدلة - السنة 1", faculty: "pharmacy", study_year: 1 },
  ] }),
  useSetupStudentProfileMutation: () => ({ mutateAsync: mockSetup, isPending: false }),
}));
jest.mock("../../../store/appStore", () => ({ useAppStore: () => mockClearSubjects }));
jest.mock("../../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 0 }));
jest.mock("../../../assets/assets", () => ({ assets: { characters: { rasheed: {} } } }));
jest.mock("../../characters/components/CharacterHeroCard", () => ({ CharacterHeroCard: () => null }));
jest.mock("../../../design/components", () => ({ BaraqSelectableCard: jest.requireActual("react-native").Pressable }));
jest.mock("../components/useAuthKeyboardHeader", () => ({ useAuthKeyboardHeader: () => undefined }));
jest.mock("../components/AuthFormShell", () => ({ AuthFormShell: jest.requireActual("react-native").View }));
jest.mock("../../../components/layout", () => ({ AppShell: jest.requireActual("react-native").View }));
jest.mock("../../../components/animated", () => ({ PressableScale: jest.requireActual("react-native").Pressable }));
jest.mock("../../../design/motion/useReducedMotion", () => ({ useReducedMotion: () => true }));
jest.mock("../../../hooks/useAppTheme", () => ({
  useAppTheme: () => {
    const { colors } = jest.requireActual("../../../theme/themes").appThemes.light;
    const { resolveColor } = jest.requireActual("../../../theme/colors");
    return { colors, mode: "light", resolveColor: (value: string) => resolveColor(value, colors) };
  },
}));
jest.mock("../../../components/ui", () => ({
  AppButton: jest.requireActual("../../../components/ui/AppButton").AppButton,
  AppText: jest.requireActual("../../../components/ui/AppText").AppText,
  AppScreen: jest.requireActual("react-native").View,
  AppCard: jest.requireActual("react-native").View,
  AppChip: jest.requireActual("../../../components/ui/AppChip").AppChip,
  AppIcon: () => null,
}));
jest.mock("../../../components/forms", () => ({
  AppTextInput: jest.requireActual("../../../components/forms/AppTextInput").AppTextInput,
  AppPasswordInput: jest.requireActual("../../../components/forms/AppPasswordInput").AppPasswordInput,
  AppSelectField: jest.requireActual("../../../components/forms/AppSelectField").AppSelectField,
  ChipChoiceField: jest.requireActual("../../../components/forms/ChipChoiceField").ChipChoiceField,
}));

beforeEach(() => { jest.clearAllMocks(); });
afterEach(() => { jest.useRealTimers(); });
const typeIn = (name: string, value: string) => fireEvent.changeText(screen.getByLabelText(name), value);
const press = (id: string) => fireEvent.press(screen.getByTestId(id));

test("bad credentials do not expose a transport message", async () => {
  mockLogin.mockRejectedValueOnce({ code: "UNAUTHORIZED", message: "private detail" });
  renderScreen(LoginScreen);
  typeIn("البريد الإلكتروني", email);
  typeIn("كلمة المرور", "wrong");
  press("login-submit");
  expect(await screen.findByText(/تحقّق من البريد الإلكتروني وكلمة المرور/)).toBeTruthy();
  expect(screen.queryByText("private detail")).toBeNull();
});

test("registration requires matching passwords before any request", async () => {
  renderScreen(RegisterScreen);
  typeIn("الاسم الكامل", "New User");
  typeIn("البريد الإلكتروني", email);
  typeIn("كلمة المرور", "StrongPass123!");
  typeIn("تأكيد كلمة المرور", "different");
  press("register-submit");
  expect(await screen.findByText("كلمتا المرور غير متطابقتين.")).toBeTruthy();
  expect(mockRegister).not.toHaveBeenCalled();
});

test("recovery failure cannot display the accepted request state", async () => {
  mockRequest.mockRejectedValueOnce({ code: "NETWORK", message: "private detail" });
  renderScreen(ForgotPasswordScreen);
  typeIn("البريد الإلكتروني", email);
  press("recovery-submit");
  expect(await screen.findByText(/تعذّر الاتصال/)).toBeTruthy();
  expect(screen.queryByText(/أُرسلت تعليمات/)).toBeNull();
});

test("missing reset parameters are rejected before submission", () => {
  renderScreen(ResetPasswordScreen);
  expect(screen.getByText("طلب رابط جديد")).toBeTruthy();
  expect(mockReset).not.toHaveBeenCalled();
});

test("a reset link is submitted once while pending and rejection stays local", async () => {
  let reject!: (reason: unknown) => void;
  mockReset.mockReturnValueOnce(new Promise<void>((_, fail) => { reject = fail; }));
  renderScreen(ResetPasswordScreen, { uid: "uid", token: "test-only" });
  typeIn("كلمة المرور الجديدة", "StrongPass123!");
  typeIn("تأكيد كلمة المرور", "StrongPass123!");
  fireEvent.press(screen.getByText("حفظ كلمة المرور"));
  fireEvent.press(screen.getByText("حفظ كلمة المرور"));
  expect(mockReset).toHaveBeenCalledTimes(1);
  await act(async () => { reject({ code: "VALIDATION", message: "private detail" }); });
  expect(screen.getByText(/اطلب رابطًا جديدًا/)).toBeTruthy();
  expect(screen.queryByText("private detail")).toBeNull();
});

test("SMS verification labels the phone confirmation action", () => {
  renderScreen(VerifyEmailScreen, { email, channel: "sms", phoneLastDigits: "4567", resendAfter: 45 });
  expect(screen.getByText("تأكيد رقم الجوال")).toBeTruthy();
  expect(screen.getByTestId("verify-resend")).toBeDisabled();
});

test("verification sends six normalized digits to the server and shows rejection", async () => {
  mockVerify.mockRejectedValueOnce({ code: "VALIDATION", message: "private detail" });
  renderScreen(VerifyEmailScreen, { email });
  typeIn("رمز التحقق", "٠١٢٣٤٥");
  press("verify-submit");
  expect(await screen.findByText(/انتهت صلاحيته/)).toBeTruthy();
  expect(mockVerify).toHaveBeenCalledWith({ email, code: "012345" });
  expect(screen.queryByText("private detail")).toBeNull();
});

test("resend stays locked initially and uses the server retry period", async () => {
  jest.useFakeTimers();
  mockResend.mockRejectedValueOnce({ code: "RATE_LIMIT", message: "private detail", retryAfterSeconds: 95 });
  renderScreen(VerifyEmailScreen, { email });
  press("verify-resend");
  expect(mockResend).not.toHaveBeenCalled();
  act(() => { jest.advanceTimersByTime(60000); });
  await act(async () => { press("verify-resend"); });
  expect(screen.getByText(/بعد 95 ثانية/)).toBeTruthy();
  act(() => { jest.advanceTimersByTime(94000); });
  press("verify-resend");
  expect(mockResend).toHaveBeenCalledTimes(1);
});

test("profile completion advances only after a confirmed save", async () => {
  mockSetup.mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ is_setup_completed: false }).mockResolvedValueOnce({ is_setup_completed: true });
  renderScreen(ProfileSetupScreen);
  fireEvent.press(screen.getByTestId("academic-stage"));
  fireEvent.press(screen.getByText("الجامعة"));
  typeIn("الصف الدراسي", "السنة الأولى");
  typeIn("ساعات الدراسة اليومية", "٢");
  press("academic-submit");
  await waitFor(() => expect(mockSetup).toHaveBeenCalledTimes(1));
  expect(mockNavigation.replace).not.toHaveBeenCalled();
  expect(mockClearSubjects).not.toHaveBeenCalled();
  press("academic-submit");
  expect(await screen.findByText(/لم يكتمل الملف الدراسي/)).toBeTruthy();
  expect(mockNavigation.replace).not.toHaveBeenCalled();
  press("academic-submit");
  await waitFor(() => expect(mockNavigation.replace).toHaveBeenCalledWith("SubjectsSelection"));
  expect(mockSetup).toHaveBeenCalledWith(expect.objectContaining({ daily_study_hours: 2, education_stage: 1 }));
});

test("a faculty student submits the stage of the chosen year and the year as grade level", async () => {
  mockSetup.mockResolvedValueOnce({ is_setup_completed: true });
  renderScreen(ProfileSetupScreen);
  fireEvent.press(screen.getByText("الطب البشري"));
  expect(screen.queryByTestId("academic-stage")).toBeNull();
  expect(screen.queryByLabelText("الصف الدراسي")).toBeNull();
  expect(screen.getByText("السنة الثالثة")).toBeTruthy();
  fireEvent.press(screen.getByText("السنة الثالثة"));
  typeIn("التخصص", "باطنة");
  press("academic-submit");
  await waitFor(() => expect(mockNavigation.replace).toHaveBeenCalledWith("SubjectsSelection"));
  expect(mockSetup).toHaveBeenCalledWith(
    expect.objectContaining({ education_stage: 13, grade_level: "3", specialization: "باطنة" }),
  );
});

test("a faculty student must choose a study year before saving", async () => {
  renderScreen(ProfileSetupScreen);
  fireEvent.press(screen.getByText("الصيدلة"));
  press("academic-submit");
  expect(await screen.findByText("اختر السنة الدراسية.")).toBeTruthy();
  expect(mockSetup).not.toHaveBeenCalled();
});

test("switching back to school lists only school stages", () => {
  renderScreen(ProfileSetupScreen);
  fireEvent.press(screen.getByText("الطب البشري"));
  fireEvent.press(screen.getByText("مدرسي"));
  fireEvent.press(screen.getByTestId("academic-stage"));
  expect(screen.getByText("الجامعة")).toBeTruthy();
  expect(screen.queryByText("طب - السنة 1")).toBeNull();
});
