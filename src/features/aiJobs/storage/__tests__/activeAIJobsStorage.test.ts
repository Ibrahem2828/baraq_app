import * as SecureStore from "expo-secure-store";

import { clearActiveAIJobs, getActiveAIJobs, reconcileTrackedAIJob, stopTrackingAIJob, subscribeToActiveAIJobs, trackActiveAIJob } from "../activeAIJobsStorage";

describe("active AI jobs storage", () => {
  let stored: string | null;

  beforeEach(() => {
    stored = null;
    jest.spyOn(SecureStore, "getItemAsync").mockImplementation(async () => stored);
    jest.spyOn(SecureStore, "setItemAsync").mockImplementation(async (_key, value) => { stored = value; });
    jest.spyOn(SecureStore, "deleteItemAsync").mockImplementation(async () => { stored = null; });
  });

  afterEach(() => jest.restoreAllMocks());

  it("treats missing, malformed, and invalid persisted data as empty", async () => {
    expect(await getActiveAIJobs()).toEqual([]);
    stored = "not-json";
    expect(await getActiveAIJobs()).toEqual([]);
    stored = JSON.stringify([null, { publicId: 3 }, { publicId: "ok", createdAt: "now" }]);
    expect(await getActiveAIJobs()).toEqual([{ publicId: "ok", createdAt: "now" }]);
  });

  it("tracks, deduplicates, updates, and removes jobs", async () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToActiveAIJobs(listener);
    await trackActiveAIJob({ publicId: "job-1", createdAt: "one" });
    await trackActiveAIJob({ publicId: "job-1", createdAt: "one" });
    await trackActiveAIJob({ publicId: "job-1", createdAt: "two" });
    expect(await getActiveAIJobs()).toEqual([{ publicId: "job-1", createdAt: "two" }]);
    await stopTrackingAIJob("missing");
    await stopTrackingAIJob("job-1");
    expect(await getActiveAIJobs()).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(3);
    unsubscribe();
  });

  it("reconciles active and terminal jobs and clears all state", async () => {
    await reconcileTrackedAIJob({ public_id: "job-2", status: "processing", created_at: "now" });
    expect(await getActiveAIJobs()).toHaveLength(1);
    await reconcileTrackedAIJob({ public_id: "job-2", status: "completed", created_at: "now" });
    expect(await getActiveAIJobs()).toEqual([]);
    await clearActiveAIJobs();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
  });
});
