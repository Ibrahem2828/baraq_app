import React from "react";
import { render } from "@testing-library/react-native";
import { Platform, Text } from "react-native";

import { AuthFormShell } from "../AuthFormShell";

it("keeps the Android keyboard open while scrolling through a form", () => {
  expect(Platform.OS).toBe("android");
  const { getByTestId } = render(
    <AuthFormShell title="Title" description="Description"><Text>Form</Text></AuthFormShell>,
  );
  expect(getByTestId("auth-form-scroll").props.keyboardDismissMode).toBe("none");
});
