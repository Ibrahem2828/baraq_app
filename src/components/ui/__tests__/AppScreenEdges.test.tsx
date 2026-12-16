import React from "react";
import { render } from "@testing-library/react-native";
import { Text } from "react-native";
import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";
import { HeaderHeightContext } from "@react-navigation/elements";

import { AppScreen, getUncoveredEdges } from "../AppScreen";

const mockSafeArea = jest.fn();
jest.mock("react-native-safe-area-context", () => {
  const { View } = jest.requireActual("react-native");
  return {
    SafeAreaView: (props: { edges?: string[]; children?: React.ReactNode }) => {
      mockSafeArea(props.edges);
      return <View>{props.children}</View>;
    },
  };
});
jest.mock("../../animated/AnimatedScreen", () => ({
  AnimatedScreen: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

describe("AppScreen safe-area edges", () => {
  beforeEach(() => mockSafeArea.mockClear());

  it("pads every edge when no header or tab bar is present", () => {
    expect(getUncoveredEdges(false, false)).toEqual(["top", "left", "right", "bottom"]);
  });

  it("skips the top edge under a header and the bottom edge above a tab bar", () => {
    expect(getUncoveredEdges(true, true)).toEqual(["left", "right"]);
    expect(getUncoveredEdges(true, false)).toEqual(["left", "right", "bottom"]);
    expect(getUncoveredEdges(false, true)).toEqual(["top", "left", "right"]);
  });

  it("reads the header and tab bar from the navigators' contexts", () => {
    render(
      <HeaderHeightContext.Provider value={96}>
        <BottomTabBarHeightContext.Provider value={72}>
          <AppScreen animate={false}><Text>tab screen</Text></AppScreen>
        </BottomTabBarHeightContext.Provider>
      </HeaderHeightContext.Provider>,
    );
    expect(mockSafeArea).toHaveBeenLastCalledWith(["left", "right"]);
  });

  it("pads top and bottom on a screen outside any navigator chrome", () => {
    render(<AppScreen animate={false}><Text>auth screen</Text></AppScreen>);
    expect(mockSafeArea).toHaveBeenLastCalledWith(["top", "left", "right", "bottom"]);
  });

  it("honours an explicit edges prop", () => {
    render(
      <HeaderHeightContext.Provider value={96}>
        <AppScreen animate={false} edges={["top"]}><Text>custom</Text></AppScreen>
      </HeaderHeightContext.Provider>,
    );
    expect(mockSafeArea).toHaveBeenLastCalledWith(["top"]);
  });
});
