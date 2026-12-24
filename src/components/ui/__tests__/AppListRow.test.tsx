import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { controls } from "../../../theme";
import { AppListRow } from "../AppListRow";

jest.mock("../AppIcon", () => ({ AppIcon: () => null }));

describe("AppListRow", () => {
  it("renders the row, fires onPress and reaches the controls touch target", () => {
    const onPress = jest.fn();
    const { getByRole, getByText } = render(
      <AppListRow description="تنبيهات الحساب" label="الإشعارات" onPress={onPress} />,
    );

    expect(getByText("الإشعارات")).toBeTruthy();
    expect(getByText("تنبيهات الحساب")).toBeTruthy();
    const row = getByRole("button", { name: /الإشعارات/ });
    fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);

    const flatStyle = Object.assign({}, ...[row.props.style].flat(Infinity));
    expect(flatStyle.minHeight).toBeGreaterThanOrEqual(controls.target);
  });
});
