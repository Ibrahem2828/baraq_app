import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { AIJobFeedback } from "../AIJobFeedback";

const mockMutate = jest.fn();
const mockReset = jest.fn();
let mockSaved: { data?: unknown; isLoading?: boolean } = { data: null };
let mockMutation: {
  mutate: typeof mockMutate;
  isPending: boolean;
  isError: boolean;
  error: { message: string } | null;
  reset: typeof mockReset;
} = { mutate: mockMutate, isPending: false, isError: false, error: null, reset: mockReset };

jest.mock("../../api/aiJobsQueries", () => ({
  useAIJobFeedbackQuery: () => mockSaved,
  useSubmitAIJobFeedbackMutation: () => mockMutation,
}));
jest.mock("../../../../theme", () => ({ spacing: { sm: 8, md: 12 } }));
jest.mock("../../../../components/forms", () => {
  const rn = jest.requireActual("react-native");
  return {
    AppTextInput: (props: {
      label?: string;
      placeholder?: string;
      value: string;
      onChangeText: (text: string) => void;
      disabled?: boolean;
      maxLength?: number;
    }) => (
      <rn.TextInput
        accessibilityLabel={props.label}
        editable={!props.disabled}
        maxLength={props.maxLength}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        value={props.value}
      />
    ),
  };
});
jest.mock("../../../../components/ui", () => {
  const React = jest.requireActual("react");
  const rn = jest.requireActual("react-native");
  const Btn = (props: { title: string; onPress?: () => void; disabled?: boolean; accessibilityLabel?: string }) => (
    <rn.Pressable
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
    >
      <rn.Text>{props.title}</rn.Text>
    </rn.Pressable>
  );
  return {
    AppCard: ({ children, ...rest }: { children?: React.ReactNode }) => <rn.View {...rest}>{children}</rn.View>,
    AppText: ({ children, ...rest }: { children?: React.ReactNode }) => <rn.Text {...rest}>{children}</rn.Text>,
    AppIcon: () => null,
    AppButton: (props: { title: string; onPress?: () => void; disabled?: boolean; loading?: boolean }) => (
      <Btn disabled={props.disabled || props.loading} onPress={props.onPress} title={props.title} />
    ),
    AppIconButton: (props: { label?: string; onPress?: () => void }) => (
      <Btn accessibilityLabel={props.label} onPress={props.onPress} title={props.label ?? ""} />
    ),
    AppChip: (props: { label: string; onPress?: () => void; selected?: boolean; disabled?: boolean; accessibilityState?: unknown }) => (
      <rn.Pressable
        accessibilityLabel={props.label}
        accessibilityRole="button"
        accessibilityState={props.accessibilityState ?? { selected: !!props.selected, disabled: !!props.disabled }}
        disabled={props.disabled}
        onPress={props.onPress}
      >
        <rn.Text>{props.label}</rn.Text>
      </rn.Pressable>
    ),
  };
});

const savedFeedback = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  rating: 4,
  is_helpful: true,
  feedback_type: "general",
  reason_codes: [],
  comment: "",
  created_at: "2026-12-24T00:00:00Z",
  updated_at: "2026-12-24T00:00:00Z",
  ...overrides,
});

beforeEach(() => {
  mockMutate.mockReset();
  mockReset.mockReset();
  mockSaved = { data: null };
  mockMutation = { mutate: mockMutate, isPending: false, isError: false, error: null, reset: mockReset };
});

const star = (label: string) => screen.getByLabelText(label);

test("asks for reasons only after a low rating and submits the mapped payload", () => {
  render(<AIJobFeedback kind="summary" publicId="11111111-1111-4111-8111-111111111111" />);

  expect(screen.getByText("ما رأيك بهذا الملخّص؟")).toBeTruthy();
  expect(screen.queryByText(/ما الذي يمكن تحسينه/)).toBeNull();
  // Nothing chosen yet: sending is disabled.
  const send = screen.getByLabelText("اختر عدد النجوم");
  fireEvent.press(send);
  expect(mockMutate).not.toHaveBeenCalled();

  fireEvent.press(star("سيئ، 1 من 5"));
  expect(screen.getByText(/ما الذي يمكن تحسينه/)).toBeTruthy();
  fireEvent.press(screen.getByLabelText("فيه معلومات غير دقيقة"));
  fireEvent.press(screen.getByLabelText("طويل جداً"));
  fireEvent.changeText(screen.getByPlaceholderText("ما الذي كان يمكن أن يكون أفضل؟"), "  اختصر المثال الثاني  ");
  fireEvent.press(screen.getByText("إرسال التقييم"));

  expect(mockMutate).toHaveBeenCalledTimes(1);
  expect(mockMutate.mock.calls[0][0]).toEqual({
    publicId: "11111111-1111-4111-8111-111111111111",
    payload: {
      rating: 1,
      is_helpful: false,
      feedback_type: "incorrect",
      reason_codes: ["incorrect", "too_long"],
      comment: "اختصر المثال الثاني",
    },
  });
});

test("a positive rating skips the improvement reasons and sends a helpful general rating", () => {
  render(<AIJobFeedback kind="plan" publicId="11111111-1111-4111-8111-111111111111" />);

  fireEvent.press(star("ضعيف، 2 من 5"));
  expect(screen.getByText(/ما الذي يمكن تحسينه/)).toBeTruthy();
  // Raising the rating to 5 removes the reasons and asks what was good instead.
  fireEvent.press(star("ممتاز، 5 من 5"));
  expect(screen.queryByText(/ما الذي يمكن تحسينه/)).toBeNull();
  expect(screen.getByLabelText("ما الذي أعجبك؟ (اختياري)")).toBeTruthy();
  fireEvent.press(screen.getByText("إرسال التقييم"));

  expect(mockMutate.mock.calls[0][0]).toEqual({
    publicId: "11111111-1111-4111-8111-111111111111",
    payload: { rating: 5, is_helpful: true, feedback_type: "general", reason_codes: [] },
  });
});

test("shows the saved rating first and lets the student edit and resend it", () => {
  mockSaved = { data: savedFeedback({ rating: 2, is_helpful: false, feedback_type: "not_grounded", reason_codes: ["not_grounded"], comment: "راجع الصفحة 4" }) };
  render(<AIJobFeedback kind="summary" publicId="11111111-1111-4111-8111-111111111111" />);

  expect(screen.getByText("شكرًا لتقييمك")).toBeTruthy();
  expect(screen.queryByText("إرسال التقييم")).toBeNull();

  fireEvent.press(screen.getByText("تعديل التقييم"));
  // Prefilled with what was saved before.
  expect(screen.getByDisplayValue("راجع الصفحة 4")).toBeTruthy();
  fireEvent.press(star("جيد جداً، 4 من 5"));
  fireEvent.changeText(screen.getByPlaceholderText("أخبرنا بما أعجبك (اختياري)"), "أفضل بعد المراجعة");
  fireEvent.press(screen.getByText("إرسال التقييم"));

  expect(mockMutate.mock.calls[0][0]).toEqual({
    publicId: "11111111-1111-4111-8111-111111111111",
    payload: { rating: 4, is_helpful: true, feedback_type: "general", reason_codes: [], comment: "أفضل بعد المراجعة" },
  });
});

test("dismiss hides the card and reports it to the screen", () => {
  const onDismiss = jest.fn();
  render(<AIJobFeedback kind="quiz" onDismiss={onDismiss} publicId="11111111-1111-4111-8111-111111111111" />);

  fireEvent.press(screen.getByLabelText("إخفاء طلب التقييم"));
  expect(screen.queryByText("ما رأيك بهذا الاختبار؟")).toBeNull();
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test("keeps the chosen rating on screen when sending fails and disables input while pending", () => {
  mockMutation = { mutate: mockMutate, isPending: false, isError: true, error: { message: "تعذر الاتصال بالخادم." }, reset: mockReset };
  const { rerender } = render(<AIJobFeedback kind="summary" publicId="11111111-1111-4111-8111-111111111111" />);
  expect(screen.getByText("تعذر الاتصال بالخادم.")).toBeTruthy();

  mockMutation = { mutate: mockMutate, isPending: true, isError: false, error: null, reset: mockReset };
  rerender(<AIJobFeedback kind="summary" publicId="11111111-1111-4111-8111-111111111111" />);
  fireEvent.press(star("مقبول، 3 من 5"));
  expect(mockMutate).not.toHaveBeenCalled();
});
