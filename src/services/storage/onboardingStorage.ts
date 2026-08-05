import * as SecureStore from "expo-secure-store";

import { STORAGE_KEYS } from "../../config/constants";

export const getOnboardingSeen = async (): Promise<boolean> =>
  (await SecureStore.getItemAsync(STORAGE_KEYS.onboardingSeen)) === "true";

export const setOnboardingSeen = () =>
  SecureStore.setItemAsync(STORAGE_KEYS.onboardingSeen, "true");