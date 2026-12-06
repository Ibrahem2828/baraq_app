import React from "react";
import { act, fireEvent, render } from "@testing-library/react-native";
import { Keyboard, Platform, Text, UIManager } from "react-native";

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

it("adds keyboard clearance and measures the focused field on Android", () => {
  jest.useFakeTimers();
  const platform = jest.replaceProperty(Platform, "OS", "android");
  const listener = jest.spyOn(Keyboard, "addListener");
  const measure = jest.fn();
  Object.defineProperty(UIManager, "measureInWindow", { configurable: true, value: measure });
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
  expect(measure).toHaveBeenCalledWith(123, expect.any(Function));
  unmount();
  Reflect.deleteProperty(UIManager, "measureInWindow");
  listener.mockRestore();
  platform.restore();
  jest.useRealTimers();
});
