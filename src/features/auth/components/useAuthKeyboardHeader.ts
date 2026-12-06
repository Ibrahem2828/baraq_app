import { useEffect } from "react";
import { Keyboard, Platform } from "react-native";

type AuthNavigation = { setOptions: (options: { headerShown: boolean }) => void };

/** Give compact Android screens enough room for both the focused field and its error. */
export const useAuthKeyboardHeader = (navigation: AuthNavigation) => {
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const show = Keyboard.addListener("keyboardDidShow", () => navigation.setOptions({ headerShown: false }));
    const hide = Keyboard.addListener("keyboardDidHide", () => navigation.setOptions({ headerShown: true }));
    return () => { show.remove(); hide.remove(); };
  }, [navigation]);
};
