import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { OfflineBanner } from "../OfflineBanner";

jest.mock("@react-native-community/netinfo", () => ({
  useNetInfo: () => ({ isConnected: false, isInternetReachable: false }),
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 24, right: 0, bottom: 0, left: 0 }),
}));

it("keeps the offline notice below the Android status-bar inset", () => {
  const { getByTestId } = render(<OfflineBanner />);
  expect(StyleSheet.flatten(getByTestId("offline-banner").props.style).top).toBe(24);
});
