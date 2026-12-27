import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { DevSettings, I18nManager } from "react-native";
import * as Updates from "expo-updates";

export type Language = "ar" | "en";
const key = "baraq.language";
export const useLanguage = create<{ language: Language; ready: boolean }>(() => ({ language: "ar", ready: false }));

function apply(language: Language) {
  const rtl = language === "ar";
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  useLanguage.setState({ language, ready: true });
}

export async function loadLanguage() {
  const stored = await SecureStore.getItemAsync(key).catch(() => null);
  apply(stored === "en" ? "en" : "ar");
}

export async function saveLanguage(language: Language) {
  const directionChanged = I18nManager.isRTL !== (language === "ar");
  await SecureStore.setItemAsync(key, language);
  apply(language);
  if (!directionChanged) return { restartRequired: false };
  try {
    await Updates.reloadAsync();
    return { restartRequired: false };
  } catch {
    // Expo Updates is not available in Expo Go and some development builds.
    if (__DEV__ && typeof DevSettings?.reload === "function") {
      try {
        DevSettings.reload();
        return { restartRequired: false };
      } catch {
        // The persisted preference is still valid; the user can restart manually.
      }
    }
    return { restartRequired: true };
  }
}
