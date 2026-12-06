import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { AppButton } from "../AppButton";

describe("AppButton", () => {
  it("renders the title and fires onPress", () => {
    const onPress = jest.fn();
    const { getByRole } = render(<AppButton onPress={onPress} title="حفظ" />);

    fireEvent.press(getByRole("button", { name: "حفظ" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("exposes disabled state to assistive tech and blocks presses", () => {
    const onPress = jest.fn();
    const { getByRole } = render(<AppButton disabled onPress={onPress} title="إرسال" />);

    const button = getByRole("button", { name: "إرسال" });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });

    fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("marks itself busy and blocks presses while loading", () => {
    const onPress = jest.fn();
    const { getByRole } = render(<AppButton loading onPress={onPress} title="جارٍ الحفظ" />);

    const button = getByRole("button", { name: "جارٍ الحفظ" });
    expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true });

    fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("restores its accessible label and clears busy after loading", () => {
    const { getByRole, rerender } = render(<AppButton loading title="إرسال" />);
    rerender(<AppButton title="إرسال" />);
    const button = getByRole("button", { name: "إرسال" });
    expect(button.props.accessibilityState).toMatchObject({ busy: false, disabled: false });
  });
});
