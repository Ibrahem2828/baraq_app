import React from "react";
import { View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useUnreadNotificationCountQuery } from "../../features/notifications/api/notificationsQueries";
import { getDirectionalRow } from "../../config/rtl";
import type { AppStackParamList } from "../../navigation/types";
import { AppBadge, AppIcon, AppIconButton } from "../ui";
import { AppHeaderMenu } from "./AppHeaderMenu";

export const HeaderActions = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const unreadQuery = useUnreadNotificationCountQuery();
  const count = unreadQuery.data?.count ?? 0;
  return (
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: 8 }}>
      <View>
        <AppIconButton
          accessibilityLabel="فتح الإشعارات"
          icon={<AppIcon name="notifications-outline" />}
          onPress={() => navigation.navigate("Notifications")}
          size="sm"
          variant="surface"
        />
        {count > 0 ? (
          <View pointerEvents="none" style={{ position: "absolute", right: -4, top: -5 }}>
            <AppBadge label={count > 99 ? "99+" : String(count)} tone="red" />
          </View>
        ) : null}
      </View>
      <AppHeaderMenu />
    </View>
  );
};
