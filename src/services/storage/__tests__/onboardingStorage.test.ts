import { getOnboardingSeen, setOnboardingSeen } from "../onboardingStorage";

const mockValues = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(async (key: string, value: string) => mockValues.set(key, value)),
  getItemAsync: jest.fn(async (key: string) => mockValues.get(key) ?? null),
}));

describe("onboardingStorage", () => {
  beforeEach(() => mockValues.clear());

  it("keeps the legacy flag compatible while persisting the versioned flag", async () => {
    await expect(getOnboardingSeen()).resolves.toBe(false);
    await setOnboardingSeen();
    await expect(getOnboardingSeen()).resolves.toBe(true);
  });
});