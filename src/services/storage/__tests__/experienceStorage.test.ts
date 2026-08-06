import { clearExperienceFlag, experienceKeys, readExperienceFlag, writeExperienceFlag } from "../experienceStorage";

const mockValues = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(async (key: string, value: string) => mockValues.set(key, value)),
  getItemAsync: jest.fn(async (key: string) => mockValues.get(key) ?? null),
  deleteItemAsync: jest.fn(async (key: string) => mockValues.delete(key)),
}));

describe("experienceStorage", () => {
  beforeEach(() => mockValues.clear());

  it("persists coach marks without storing user content", async () => {
    const key = experienceKeys.coachTour("source_upload");
    await expect(readExperienceFlag("coach", key)).resolves.toBe(false);
    await writeExperienceFlag("coach", key);
    await expect(readExperienceFlag("coach", key)).resolves.toBe(true);
    await clearExperienceFlag("coach", key);
    await expect(readExperienceFlag("coach", key)).resolves.toBe(false);
  });

  it("uses stable versioned keys for first-time pulses", () => {
    expect(experienceKeys.firstTimePulse("source_upload_picker")).toBe("first_time_pulse.source_upload_picker.v1");
  });
});