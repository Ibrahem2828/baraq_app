import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { AppSelectField } from "../AppSelectField";

describe("AppSelectField", () => {
  it("shows the placeholder when no value is selected and fires onPress", () => {
    const onPress = jest.fn();
    const { getByRole, getByText } = render(
      <AppSelectField
        label="المرحلة الدراسية"
        onPress={onPress}
        placeholder="اختر المرحلة"
      />,
    );

    expect(getByText("اختر المرحلة")).toBeTruthy();

    fireEvent.press(getByRole("button", { name: "المرحلة الدراسية" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("exposes the selected value and blocks presses while disabled", () => {
    const onPress = jest.fn();
    const { getByRole, getByText } = render(
      <AppSelectField
        disabled
        label="المادة"
        onPress={onPress}
        placeholder="اختر المادة"
        value="الرياضيات"
      />,
    );

    expect(getByText("الرياضيات")).toBeTruthy();

    const field = getByRole("button", { name: "المادة" });
    expect(field.props.accessibilityState).toMatchObject({ disabled: true });

    fireEvent.press(field);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("announces a validation error", () => {
    const { getByRole } = render(
      <AppSelectField
        error="اختيار المادة مطلوب"
        label="المادة"
        onPress={jest.fn()}
        placeholder="اختر المادة"
      />,
    );

    expect(getByRole("alert")).toBeTruthy();
  });
});
