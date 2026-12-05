import React from "react";
import { render } from "@testing-library/react-native";

import { AppTextInput } from "../AppTextInput";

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
});
