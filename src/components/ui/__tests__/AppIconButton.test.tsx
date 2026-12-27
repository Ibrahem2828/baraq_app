import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { Text } from "react-native";

import { controls } from "../../../theme";

import { AppIconButton } from "../AppIconButton";

describe("AppIconButton", () => {
  it("uses the accessibilityLabel (falling back to the visible label) and fires onPress", () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <AppIconButton icon={<Text>x</Text>} label="إغلاق" onPress={onPress} />,
    );

    fireEvent.press(getByRole("button", { name: "إغلاق" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("prefers an explicit accessibilityLabel over the visible label", () => {
    const { getByRole } = render(
      <AppIconButton
        accessibilityLabel="حذف المصدر"
        icon={<Text>x</Text>}
        label="حذف"
        onPress={jest.fn()}
      />,
    );

    expect(getByRole("button", { name: "حذف المصدر" })).toBeTruthy();
  });

  it("meets the minimum 44x44 touch target at every declared size", () => {
    const sizes = ["sm", "md", "lg"] as const;
    sizes.forEach((size) => {
      const { getByRole } = render(
        <AppIconButton icon={<Text>x</Text>} label={`زر-${size}`} onPress={jest.fn()} size={size} />,
      );
      const button = getByRole("button", { name: `زر-${size}` });
      const flatStyle = Object.assign({}, ...[button.props.style].flat());
      expect(flatStyle.width).toBeGreaterThanOrEqual(44);
      expect(flatStyle.height).toBeGreaterThanOrEqual(44);
    });
  });

  it("extends the sm/md effective touch target to the controls target via hitSlop without resizing", () => {
    const sizes = ["sm", "md", "lg"] as const;
    sizes.forEach((size) => {
      const { getByRole } = render(
        <AppIconButton icon={<Text>x</Text>} label={`هدف-${size}`} onPress={jest.fn()} size={size} />,
      );
      const button = getByRole("button", { name: `هدف-${size}` });
      const flatStyle = Object.assign({}, ...[button.props.style].flat(Infinity));
      const hitSlop = button.props.hitSlop as
        | { top: number; bottom: number; left: number; right: number }
        | undefined;
      const horizontal = flatStyle.width + (hitSlop ? hitSlop.left + hitSlop.right : 0);
      const vertical = flatStyle.height + (hitSlop ? hitSlop.top + hitSlop.bottom : 0);
      expect(horizontal).toBeGreaterThanOrEqual(controls.target);
      expect(vertical).toBeGreaterThanOrEqual(controls.target);
      if (size === "lg") expect(hitSlop).toBeUndefined();
      else expect(flatStyle.width).toBeLessThan(controls.target);
    });
  });

  it("marks itself disabled to assistive tech", () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <AppIconButton disabled icon={<Text>x</Text>} label="حذف" onPress={onPress} />,
    );

    const button = getByRole("button", { name: "حذف" });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
  });
});
