import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { AppText } from "../AppText";

describe("AppText", () => {
  it("uses tabular digits for balances, timers, and other numbers", () => {
    const { getByText } = render(<AppText>12:34 · 1,000</AppText>);
    expect(StyleSheet.flatten(getByText("12:34 · 1,000").props.style).fontVariant).toEqual(["tabular-nums"]);
  });
  it("does not set letterSpacing, which can clip joined Arabic text on Android", () => {
    const { getByText } = render(<AppText>كلمة المرور</AppText>);
    const style = StyleSheet.flatten(getByText("كلمة المرور").props.style);
    expect(style).not.toHaveProperty("letterSpacing");
  });

  it("still lets a caller set letterSpacing explicitly", () => {
    const { getByText } = render(<AppText style={{ letterSpacing: 1 }}>ABC</AppText>);
    expect(StyleSheet.flatten(getByText("ABC").props.style).letterSpacing).toBe(1);
  });

  it("carries the weight in the font family, not in a numeric fontWeight", () => {
    const { getByText } = render(<AppText weight="bold">نص</AppText>);
    const style = StyleSheet.flatten(getByText("نص").props.style);
    expect(style.fontWeight).toBe("normal");
    expect(style.fontFamily).toBeTruthy();
  });
});
