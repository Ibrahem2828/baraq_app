import { clearTokens, getTokens, saveTokens } from "../tokenStorage";

const mockValues = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(async (key: string, value: string) => mockValues.set(key, value)),
  getItemAsync: jest.fn(async (key: string) => mockValues.get(key) ?? null),
  deleteItemAsync: jest.fn(async (key: string) => mockValues.delete(key)),
}));

describe("tokenStorage", () => {
  beforeEach(() => mockValues.clear());

  it("persists and clears access and refresh tokens together", async () => {
    await saveTokens({ accessToken: "access", refreshToken: "refresh" });
    await expect(getTokens()).resolves.toEqual({ accessToken: "access", refreshToken: "refresh" });
    await clearTokens();
    await expect(getTokens()).resolves.toBeNull();
  });
});