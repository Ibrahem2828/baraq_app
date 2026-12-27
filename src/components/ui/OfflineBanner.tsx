import { ui } from "../../config/language";
import React from "react";
import { StyleSheet, View } from "react-native";
import { useNetInfo } from "@react-native-community/netinfo";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppTheme } from "../../hooks/useAppTheme";
import { AppText } from "./AppText";

export const OfflineBanner = () => {
  const netInfo = useNetInfo();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const offline = netInfo.isConnected === false || netInfo.isInternetReachable === false;
  if (!offline) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.container, { backgroundColor: colors.text.primary, marginTop: insets.top }]}
      testID="offline-banner"
    >
      <AppText color="text.inverse" variant="caption">{ui("أنت غير متصل بالإنترنت. ستُستأنف المهام عند عودة الشبكة.")}</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 },
});
