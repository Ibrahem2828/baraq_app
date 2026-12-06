import React from "react";
import { StyleSheet, View } from "react-native";
import { useNetInfo } from "@react-native-community/netinfo";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "./AppText";

export const OfflineBanner = () => {
  const netInfo = useNetInfo();
  const insets = useSafeAreaInsets();
  const offline = netInfo.isConnected === false || netInfo.isInternetReachable === false;
  if (!offline) return null;

  return (
    <View pointerEvents="none" style={[styles.container, { top: insets.top }]} testID="offline-banner">
      <AppText color="text.inverse" variant="caption">أنت غير متصل بالإنترنت. ستُستأنف المهام عند عودة الشبكة.</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: "center", backgroundColor: "#334155", left: 0, paddingHorizontal: 16, paddingVertical: 10, position: "absolute", right: 0, top: 0, zIndex: 100 },
});
