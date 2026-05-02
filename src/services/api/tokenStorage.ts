import * as SecureStore from "expo-secure-store";

import { STORAGE_KEYS } from "../../config/constants";

export const saveTokens = async (accessToken: string, refreshToken: string): Promise<void> => {
  await Promise.all([
    SecureStore.setItemAsync(STORAGE_KEYS.accessToken, accessToken),
    SecureStore.setItemAsync(STORAGE_KEYS.refreshToken, refreshToken),
  ]);
};

export const getAccessToken = async (): Promise<string | null> =>
  SecureStore.getItemAsync(STORAGE_KEYS.accessToken);

export const getRefreshToken = async (): Promise<string | null> =>
  SecureStore.getItemAsync(STORAGE_KEYS.refreshToken);

export const saveAccessToken = async (accessToken: string): Promise<void> => {
  await SecureStore.setItemAsync(STORAGE_KEYS.accessToken, accessToken);
};

export const clearTokens = async (): Promise<void> => {
  await Promise.all([
    SecureStore.deleteItemAsync(STORAGE_KEYS.accessToken),
    SecureStore.deleteItemAsync(STORAGE_KEYS.refreshToken),
  ]);
};
