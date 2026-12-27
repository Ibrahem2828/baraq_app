import { ui , uiFormat } from "../../config/language";
import React from "react";
import { View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useUnreadNotificationCountQuery } from "../../features/notifications/api/notificationsQueries";
import { useWalletBalanceQuery } from "../../features/subscriptions/api/walletBalance";
import { getDirectionalRow } from "../../config/rtl";
import type { AppStackParamList } from "../../navigation/types";
import { AppBadge, AppIcon, AppIconButton, AppText } from "../ui";
import { useAppTheme } from "../../hooks/useAppTheme";
import { AppHeaderMenu } from "./AppHeaderMenu";

export const HeaderActions = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const unreadQuery = useUnreadNotificationCountQuery();
  const count = unreadQuery.data?.count ?? 0;
  const { colors } = useAppTheme();
  const balanceQuery = useWalletBalanceQuery();
  // Shown only once a real balance has loaded: a wallet the deployment has not
  // enabled must leave no trace in the header.
  const balance = balanceQuery.isSuccess ? balanceQuery.data : undefined;
  return (
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: 8 }}>
      {balance === undefined ? null : (
        <AppIconButton
          accessibilityLabel={uiFormat("رصيدك {0} توكن. فتح المحفظة", balance.toLocaleString("ar-EG"))}
          icon={
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: 4 }}>
              <AppIcon color={colors.brand.primary} name="sparkles-outline" size={16} />
              <AppText variant="caption" weight="bold">
                {balance.toLocaleString("ar-EG")}
              </AppText>
            </View>
          }
          onPress={() => navigation.navigate("Subscription")}
          size="sm"
          variant="surface"
        />
      )}
      <View>
        <AppIconButton
          accessibilityLabel={ui("فتح الإشعارات")}
          icon={<AppIcon name="notifications-outline" />}
          onPress={() => navigation.navigate("Notifications")}
          size="sm"
          variant="surface"
        />
        {count > 0 ? (
          <View pointerEvents="none" style={{ position: "absolute", end: -4, top: -5 }}>
            <AppBadge label={count > 99 ? "99+" : String(count)} tone="red" />
          </View>
        ) : null}
      </View>
      <AppHeaderMenu />
    </View>
  );
};
