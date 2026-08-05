import React from "react";
import { View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useUnreadNotificationCountQuery } from "../../features/notifications/api/notificationsQueries";
import type { AppStackParamList } from "../../navigation/types";
import { AppBadge, AppIconButton } from "../ui";
import { AppHeaderMenu } from "./AppHeaderMenu";

export const HeaderActions = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const unreadQuery = useUnreadNotificationCountQuery();
  const count = unreadQuery.data?.count ?? 0;
  return <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 8 }}><View><AppIconButton accessibilityLabel="فتح الإشعارات" label="🔔" onPress={() => navigation.navigate("Notifications")} size="sm" variant="surface" />{count > 0 ? <View style={{ position: "absolute", right: -4, top: -5 }} pointerEvents="none"><AppBadge label={count > 99 ? "99+" : String(count)} tone="red" /></View> : null}</View><AppHeaderMenu /></View>;
};
