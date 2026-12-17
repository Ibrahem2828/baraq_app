import { appBuildNumber, appVersion, formatAppVersion } from "../appInfo";

it("reads the version from app.json and formats it", () => {
  expect(appVersion).toMatch(/^\d+\.\d+\.\d+$/);
  expect(formatAppVersion("1.0.1", 10001)).toBe("الإصدار 1.0.1 (10001)");
  expect(formatAppVersion("1.0.1", null)).toBe("الإصدار 1.0.1");
  expect(appBuildNumber === null || appBuildNumber > 0).toBe(true);
});
