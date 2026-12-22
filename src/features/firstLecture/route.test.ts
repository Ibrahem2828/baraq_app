import { featureFlags } from "../../config/featureFlags";

// The journey starts a real kholasa job, which spends a student's tokens. It
// has not been run end to end on a device against a real account, so it must
// not be reachable in the build students install. This mirrors how fahes and
// rasheed stay unregistered rather than merely unlinked.
describe("the first lecture route", () => {
  it("is off in the student build", () => {
    expect(process.env.EXPO_PUBLIC_APP_ENV === "production" && featureFlags.firstLecture).toBe(false);
  });
});
