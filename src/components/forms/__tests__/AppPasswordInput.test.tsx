import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { AppPasswordInput } from "../AppPasswordInput";

describe("AppPasswordInput", () => {
  it("masks the value by default and toggles visibility on press", () => {
    const { getByLabelText, getByRole } = render(
      <AppPasswordInput label="كلمة المرور" onChangeText={jest.fn()} value="secret" />,
    );

    const input = getByLabelText("كلمة المرور");
    expect(input.props.secureTextEntry).toBe(true);
    expect(StyleSheet.flatten(input.props.style).writingDirection).toBe("ltr");

    const toggle = getByRole("button", { name: "إظهار كلمة المرور" });
    fireEvent.press(toggle);

    expect(input.props.secureTextEntry).toBe(false);
    expect(StyleSheet.flatten(input.props.style).writingDirection).toBe("ltr");
    expect(getByRole("button", { name: "إخفاء كلمة المرور" })).toBeTruthy();
  });

  it("keeps a 44x44-capable touch target on the visibility toggle", () => {
    const { getByRole } = render(
      <AppPasswordInput label="كلمة المرور" onChangeText={jest.fn()} value="" />,
    );

    const toggle = getByRole("button", { name: "إظهار كلمة المرور" });
    const flatStyle = Object.assign({}, ...[toggle.props.style].flat());
    expect(flatStyle.minWidth).toBeGreaterThanOrEqual(44);
    expect(flatStyle.minHeight).toBeGreaterThanOrEqual(44);
  });
});
