import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { controls } from "../../../theme";
import { AppChip } from "../AppChip";

describe("AppChip", () => {
  it("fires onPress and exposes selected/disabled state merged with caller state", () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <AppChip
        accessibilityState={{ checked: true }}
        disabled
        label="رياضيات"
        onPress={onPress}
        selected
      />,
    );
    const chip = getByRole("button", { name: "رياضيات" });

    expect(chip.props.accessibilityState).toMatchObject({
      checked: true,
      disabled: true,
      selected: true,
    });
    fireEvent.press(chip);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("keeps an unselected enabled chip interactive with a false state", () => {
    const onPress = jest.fn();
    const { getByRole } = render(<AppChip label="فيزياء" onPress={onPress} />);
    const chip = getByRole("button", { name: "فيزياء" });

    expect(chip.props.accessibilityState).toMatchObject({ disabled: false, selected: false });
    fireEvent.press(chip);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("meets the controls touch target height", () => {
    const { getByRole } = render(<AppChip label="كيمياء" onPress={jest.fn()} />);
    const chip = getByRole("button", { name: "كيمياء" });
    const flatStyle = Object.assign({}, ...[chip.props.style].flat(Infinity));

    expect(flatStyle.minHeight).toBeGreaterThanOrEqual(controls.target);
  });
});
