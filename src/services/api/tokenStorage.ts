import * as SecureStore from "expo-secure-store";

import { STORAGE_KEYS } from "../../config/constants";

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export interface TokenStorage {
  getAccessToken(): Promise<string | null>;
  getRefreshToken(): Promise<string | null>;
  getTokens(): Promise<StoredTokens | null>;
  saveTokens(tokens: StoredTokens): Promise<void>;
  clearTokens(): Promise<void>;
}

class SecureTokenStorage implements TokenStorage {
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(STORAGE_KEYS.accessToken);
  }

  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(STORAGE_KEYS.refreshToken);
  }

  async getTokens(): Promise<StoredTokens | null> {
    const [accessToken, refreshToken] = await Promise.all([
      this.getAccessToken(),
      this.getRefreshToken(),
    ]);

    return accessToken && refreshToken ? { accessToken, refreshToken } : null;
  }

  async saveTokens({ accessToken, refreshToken }: StoredTokens): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEYS.accessToken, accessToken),
      SecureStore.setItemAsync(STORAGE_KEYS.refreshToken, refreshToken),
    ]);
  }

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.accessToken),
      SecureStore.deleteItemAsync(STORAGE_KEYS.refreshToken),
    ]);
  }
}

export const tokenStorage: TokenStorage = new SecureTokenStorage();

export const getAccessToken = () => tokenStorage.getAccessToken();
export const getRefreshToken = () => tokenStorage.getRefreshToken();
export const getTokens = () => tokenStorage.getTokens();
export const saveTokens = (tokens: StoredTokens) => tokenStorage.saveTokens(tokens);
export const clearTokens = () => tokenStorage.clearTokens();

export const saveAccessToken = (accessToken: string) =>
  SecureStore.setItemAsync(STORAGE_KEYS.accessToken, accessToken);