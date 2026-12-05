import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { AppTextInput } from "../AppTextInput";

jest.mock("../../../config/rtl", () => ({
  getDirectionalRow: () => "row-reverse",
  getTextAlign: () => "right",
  getWritingDirection: () => "rtl",
}));

describe("AppTextInput", () => {
  it("links the label to the input via accessibilityLabel", () => {
    const { getByLabelText } = render(
      <AppTextInput label="البريد الإلكتروني" onChangeText={jest.fn()} value="" />,
    );

    expect(getByLabelText("البريد الإلكتروني")).toBeTruthy();
  });

  it("calls onChangeText with the typed value", () => {
    const onChangeText = jest.fn();
    const { getByLabelText } = render(
      <AppTextInput label="الاسم" onChangeText={onChangeText} value="" />,
    );

    getByLabelText("الاسم").props.onChangeText("محمد");

    expect(onChangeText).toHaveBeenCalledWith("محمد");
  });

  it("marks the field disabled and non-editable when disabled", () => {
    const { getByLabelText } = render(
      <AppTextInput disabled label="الاسم" onChangeText={jest.fn()} value="" />,
    );

    const input = getByLabelText("الاسم");
    expect(input.props.editable).toBe(false);
    expect(input.props.accessibilityState).toMatchObject({ disabled: true });
  });

  it("announces a validation error as an alert", () => {
    const { getByRole, getByText } = render(
      <AppTextInput
        error="هذا الحقل مطلوب"
        label="الاسم"
        onChangeText={jest.fn()}
        value=""
      />,
    );

    const alert = getByRole("alert");
    expect(alert).toBeTruthy();
    expect(getByText("هذا الحقل مطلوب")).toBeTruthy();
  });

  it.each([
    { keyboardType: "email-address" as const },
    { keyboardType: "phone-pad" as const },
    { secureTextEntry: true },
  ])("keeps email, phone and password entry left-to-right in RTL layouts", (props) => {
    const { getByLabelText } = render(
      <AppTextInput {...props} label="بيانات الحساب" onChangeText={jest.fn()} value="" />,
    );
    const style = StyleSheet.flatten(getByLabelText("بيانات الحساب").props.style);
    expect(style.writingDirection).toBe("ltr");
    expect(style.textAlign).toBe("left");
  });

  it("keeps ordinary Arabic text right-to-left", () => {
    const { getByLabelText } = render(
      <AppTextInput label="الاسم" onChangeText={jest.fn()} value="" />,
    );
    expect(StyleSheet.flatten(getByLabelText("الاسم").props.style).writingDirection).toBe("rtl");
  });
});
