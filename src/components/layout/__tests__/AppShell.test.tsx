import React from "react";
import { Text } from "react-native";
import { render } from "@testing-library/react-native";

import { AppShell } from "../AppShell";

jest.mock("../../../hooks/useAppTheme", () => ({
  useAppTheme: () => ({
    colors: { surface: { background: "#fff", muted: "#eee" } },
    resolveColor: (value: string) => value,
  }),
}));
jest.mock("../../animated", () => ({
  AnimatedScreen: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../ui", () => ({
  AppScreen: ({ children }: { children: React.ReactNode }) => children,
  AppText: ({ children }: { children: React.ReactNode }) => children,
}));

describe("AppShell (MOB-P01-001, F-06)", () => {
  it("renders only the screen content: no global character navigation overlays it", () => {
    const screen = render(
      <AppShell scroll>
        <Text>محتوى الشاشة</Text>
      </AppShell>,
    );

    expect(screen.getByText("محتوى الشاشة")).toBeTruthy();
    // The removed bar exposed one "الانتقال إلى <character>" button per character.
    expect(screen.queryAllByLabelText(/الانتقال إلى/)).toHaveLength(0);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("no longer accepts a showCharacterBar prop", () => {
    // @ts-expect-error showCharacterBar was removed with the bar; passing it is a type error.
    const element = <AppShell showCharacterBar={false}>{null}</AppShell>;
    expect(element).toBeTruthy();
  });
});
