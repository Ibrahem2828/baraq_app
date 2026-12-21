import * as SecureStore from "expo-secure-store";

import { STORAGE_KEYS } from "../../../config/constants";

const terminalStatuses = new Set(["completed", "failed", "canceled"]);
const maximumActiveJobs = 20;
const listeners = new Set<() => void>();

export type StoredActiveAIJob = {
  publicId: string;
  createdAt: string;
};

// Logout deletion must follow any already-started read/modify/write.
let writes = Promise.resolve();
function serialize(task: () => Promise<void>) {
  const result = writes.then(task);
  writes = result.catch(() => undefined);
  return result;
}
const notify = () => listeners.forEach((listener) => listener());

const decode = (raw: string | null): StoredActiveAIJob[] => {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (item): item is StoredActiveAIJob =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as StoredActiveAIJob).publicId === "string" &&
        typeof (item as StoredActiveAIJob).createdAt === "string",
    );
  } catch {
    return [];
  }
};

export const getActiveAIJobs = async (): Promise<StoredActiveAIJob[]> =>
  decode(await SecureStore.getItemAsync(STORAGE_KEYS.activeAiJobs));

export const trackActiveAIJob = (job: StoredActiveAIJob): Promise<void> => serialize(async () => {
  const existing = await getActiveAIJobs();
  if (existing.some((item) => item.publicId === job.publicId && item.createdAt === job.createdAt)) return;

  const next = [job, ...existing.filter((item) => item.publicId !== job.publicId)].slice(
    0,
    maximumActiveJobs,
  );
  await SecureStore.setItemAsync(STORAGE_KEYS.activeAiJobs, JSON.stringify(next));
  notify();
});

export const stopTrackingAIJob = (publicId: string): Promise<void> => serialize(async () => {
  const existing = await getActiveAIJobs();
  const next = existing.filter((item) => item.publicId !== publicId);
  if (next.length === existing.length) return;

  if (next.length) {
    await SecureStore.setItemAsync(STORAGE_KEYS.activeAiJobs, JSON.stringify(next));
  } else {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.activeAiJobs);
  }
  notify();
});

export const reconcileTrackedAIJob = async (job: {
  public_id: string;
  status: string;
  created_at: string;
}): Promise<void> => {
  if (terminalStatuses.has(job.status)) {
    await stopTrackingAIJob(job.public_id);
    return;
  }
  await trackActiveAIJob({ publicId: job.public_id, createdAt: job.created_at });
};

export const clearActiveAIJobs = (): Promise<void> => serialize(async () => {
  await SecureStore.deleteItemAsync(STORAGE_KEYS.activeAiJobs);
  notify();
});

export const subscribeToActiveAIJobs = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
