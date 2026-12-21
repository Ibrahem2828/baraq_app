import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { Image, StyleSheet } from "react-native";

import { AppSuccessState } from "../AppSuccessState";

it("compact confirmation shows its text and action in one small card, without a large picture", () => {
  const onPress = jest.fn();
  const screen = render(
    <AppSuccessState
      compact
      action={{ label: "العودة للرئيسية", onPress }}
      description="تم تحديث المهمة"
      imageSource={1}
      title="تم"
    />,
  );

  expect(screen.getByText("تم")).toBeTruthy();
  expect(screen.getByText("تم تحديث المهمة")).toBeTruthy();
  expect(screen.UNSAFE_queryAllByType(Image)).toHaveLength(0);

  fireEvent.press(screen.getByText("العودة للرئيسية"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("the full version keeps its picture", () => {
  const screen = render(<AppSuccessState imageSource={1} title="تم" />);
  const images = screen.UNSAFE_queryAllByType(Image);
  expect(images).toHaveLength(1);
  expect(StyleSheet.flatten(images[0].props.style).height).toBe(156);
});
