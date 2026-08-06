import * as SecureStore from "expo-secure-store";

const experiencePrefix = "BARAQ_EXPERIENCE";

const buildKey = (namespace: string, id: string): string =>
  `${experiencePrefix}_${namespace}_${id}`.replace(/[^A-Z0-9_.-]/gi, "_").toUpperCase();

export const readExperienceFlag = async (namespace: string, id: string): Promise<boolean> =>
  (await SecureStore.getItemAsync(buildKey(namespace, id))) === "true";

export const writeExperienceFlag = async (namespace: string, id: string): Promise<void> => {
  await SecureStore.setItemAsync(buildKey(namespace, id), "true");
};

export const clearExperienceFlag = async (namespace: string, id: string): Promise<void> => {
  await SecureStore.deleteItemAsync(buildKey(namespace, id));
};

export const experienceKeys = {
  coachTour: (tourId: string) => `coach_mark.${tourId}.v1`,
  firstTimePulse: (featureId: string) => `first_time_pulse.${featureId}.v1`,
} as const;