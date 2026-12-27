import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { StitchButton } from "../StitchButton";

describe("staged Stitch button", () => {
  it.each(["إنشاء مشروع", "Create project"])("renders and activates %s", (label) => {
    const onPress = jest.fn();
    const { getByRole } = render(<StitchButton label={label} onPress={onPress} />);
    fireEvent.press(getByRole("button", { name: label }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("blocks presses and exposes the disabled state", () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <StitchButton accessibilityHint="Not available yet" disabled label="Continue" onPress={onPress} />,
    );
    const button = getByRole("button", { name: "Continue" });
    expect(button.props.accessibilityState).toMatchObject({ disabled: true });
    expect(button.props.accessibilityHint).toBe("Not available yet");
    fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});
