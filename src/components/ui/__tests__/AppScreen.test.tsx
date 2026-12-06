import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet, Text, View as mockView } from "react-native";

import { AppScreen } from "../AppScreen";

jest.mock("../../animated/AnimatedScreen", () => {
  const MockView = mockView;
  return {
    AnimatedScreen: ({ children, style }: React.PropsWithChildren<{ style?: object }>) => (
      <MockView style={style} testID="screen-animation">{children}</MockView>
    ),
  };
});

describe("AppScreen", () => {
  it("gives animated non-scrolling screen content the available height", () => {
    const { getByTestId } = render(<AppScreen safe={false}><Text>Screen content</Text></AppScreen>);
    expect(StyleSheet.flatten(getByTestId("screen-animation").props.style).flex).toBe(1);
  });

  it("does not constrain animated content in a scrolling screen", () => {
    const { getByTestId } = render(<AppScreen safe={false} scroll><Text>Long content</Text></AppScreen>);
    expect(StyleSheet.flatten(getByTestId("screen-animation").props.style)?.flex).toBeUndefined();
  });
});
