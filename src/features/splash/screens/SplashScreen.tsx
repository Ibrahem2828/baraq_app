import { ui } from "../../../config/language";
import React from "react";
import { ActivityIndicator, Image, View } from "react-native";
import { assets } from "../../../assets/assets";
import { AppScreen, AppText } from "../../../components/ui";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing } from "../../../theme";

export const SplashScreen = () => {
  const { colors } = useAppTheme();
  return (
    <AppScreen backgroundColor="surface.background">
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: spacing.lg }}>
        <AppText color="text.muted">{ui("رفيقك الدراسي الذكي")}</AppText>
        <Image source={assets.logos.primary} resizeMode="contain" style={{ width: 124, height: 124, borderRadius: radius.xl, backgroundColor: colors.neutral.white }} />
        <AppText align="center" variant="h2" weight="bold">{ui("دراستك، أوضح وأهدأ")}</AppText>
        <AppText align="center" color="text.muted">{ui("نجهّز مساحتك الدراسية ورفقاء برّاق لمساعدتك.")}</AppText>
        <ActivityIndicator accessibilityLabel={ui("جارٍ تجهيز مساحتك")} color={colors.brand.gold} />
      </View>
    </AppScreen>
  );
};
