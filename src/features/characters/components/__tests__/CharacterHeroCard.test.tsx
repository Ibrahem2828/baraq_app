import React from "react";
import { render } from "@testing-library/react-native";
import { Image, StyleSheet } from "react-native";

import { CharacterHeroCard } from "../CharacterHeroCard";

it("keeps the artwork small and hidden from screen readers so the task stays near the top", () => {
  const screen = render(
    <CharacterHeroCard
      accentColor="#2b6fd6"
      description="حدّد المادة"
      imageSource={1}
      name="فاحص"
      role="الاختبارات والمراجعة"
      statusLabel="متاح"
      title="إنشاء اختبار"
    />,
  );

  const image = screen.UNSAFE_getByType(Image);
  const style = StyleSheet.flatten(image.props.style);
  expect(style.height).toBeLessThanOrEqual(96);
  expect(style.width).toBeLessThanOrEqual(96);
  expect(image.parent?.props.importantForAccessibility).toBe("no-hide-descendants");

  expect(screen.getByText("إنشاء اختبار")).toBeTruthy();
  expect(screen.getByText("حدّد المادة")).toBeTruthy();
  expect(screen.getByText("فاحص")).toBeTruthy();
});
