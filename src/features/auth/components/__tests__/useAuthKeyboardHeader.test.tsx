import { renderHook, act } from "@testing-library/react-native";
import { Keyboard, Platform } from "react-native";
import { useAuthKeyboardHeader } from "../useAuthKeyboardHeader";

it("hides the Android header while typing and restores it when the keyboard closes", () => {
  const platform = jest.replaceProperty(Platform, "OS", "android");
  const listeners = jest.spyOn(Keyboard, "addListener");
  const setOptions = jest.fn();
  const { unmount } = renderHook(() => useAuthKeyboardHeader({ setOptions }));
  const show = listeners.mock.calls.find(([event]) => event === "keyboardDidShow")?.[1];
  const hide = listeners.mock.calls.find(([event]) => event === "keyboardDidHide")?.[1];
  act(() => { show?.({} as never); hide?.({} as never); });
  expect(setOptions.mock.calls).toEqual([[{ headerShown: false }], [{ headerShown: true }]]);
  unmount(); listeners.mockRestore(); platform.restore();
});
