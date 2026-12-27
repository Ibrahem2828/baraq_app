process.env.EXPO_PUBLIC_APP_ENV = "development";
process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.baraqapp.com";

// Vector icons load fonts asynchronously on device. Their glyph is irrelevant to component
// behavior in Jest, so render a synchronous stand-in rather than leaking updates outside act().
jest.mock("@expo/vector-icons", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return { Ionicons: ({ name }: { name: string }) => React.createElement(Text, { accessibilityElementsHidden: true }, name) };
});

// Push registration talks to the native notifications module. Keep the JS surface deterministic
// in Jest; tests configure the individual mocked methods to drive permission/token outcomes.
jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(async () => ({ granted: false, status: "undetermined" })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: false, status: "undetermined" })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: "ExponentPushToken[jest-token]", type: "expo" })),
}));
