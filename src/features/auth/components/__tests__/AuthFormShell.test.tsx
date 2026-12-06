import React from "react";
import { act, fireEvent, render } from "@testing-library/react-native";
import { Keyboard, Platform, Text } from "react-native";

import { AuthFormShell } from "../AuthFormShell";
import { AppTextInput } from "../../../../components/forms/AppTextInput";

it("keeps the Android keyboard open while scrolling through a form", () => {
  const platform = jest.replaceProperty(Platform, "OS", "android");
  const { getByTestId } = render(
    <AuthFormShell title="Title" description="Description"><Text>Form</Text></AuthFormShell>,
  );
  expect(getByTestId("auth-form-scroll").props.keyboardDismissMode).toBe("none");
  platform.restore();
});

it("adds keyboard clearance when the Android keyboard opens", () => {
  jest.useFakeTimers();
  const platform = jest.replaceProperty(Platform, "OS", "android");
  const listener = jest.spyOn(Keyboard, "addListener");
  const { getByLabelText, getByTestId, unmount } = render(
    <AuthFormShell title="Title" description="Description">
      <AppTextInput label="Email" onChangeText={jest.fn()} value="" />
    </AuthFormShell>,
  );
  fireEvent(getByLabelText("Email"), "focus", { nativeEvent: { target: 123 } });
  const show = listener.mock.calls.filter(([event]) => event === "keyboardDidShow").at(-1)?.[1];
  expect(show).toBeDefined();
  act(() => {
    show?.({ endCoordinates: { screenY: 300, height: 250 } } as never);
    jest.advanceTimersByTime(200);
  });
  expect(getByTestId("auth-form-scroll").props.contentContainerStyle.paddingBottom).toBe(290);
  unmount();
  listener.mockRestore();
  platform.restore();
  jest.useRealTimers();
});
