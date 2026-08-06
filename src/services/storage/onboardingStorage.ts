import * as SecureStore from "expo-secure-store";

import { STORAGE_KEYS } from "../../config/constants";

const onboardingVersion = "1";
const onboardingVersionKey = "BARAQ_ONBOARDING_VERSION";

export const getOnboardingSeen = async (): Promise<boolean> => {
  const [storedVersion, legacySeen] = await Promise.all([
    SecureStore.getItemAsync(onboardingVersionKey),
    SecureStore.getItemAsync(STORAGE_KEYS.onboardingSeen),
  ]);
  return storedVersion === onboardingVersion || legacySeen === "true";
};

export const setOnboardingSeen = async (): Promise<void> => {
  await Promise.all([
    SecureStore.setItemAsync(STORAGE_KEYS.onboardingSeen, "true"),
    SecureStore.setItemAsync(onboardingVersionKey, onboardingVersion),
  ]);
};