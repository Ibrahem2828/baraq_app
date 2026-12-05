import React from "react";
import { Image, ImageBackground, View } from "react-native";

import { assets } from "../../../assets/assets";
import { GemCluster } from "../../../components/brand";
import { AppBadge, AppIcon, AppLoading, AppScreen, AppText } from "../../../components/ui";
import { APP_BRAND } from "../../../config/constants";
import { spacing } from "../../../theme";

export const SplashScreen = () => (
  <AppScreen backgroundColor="surface.background" padding={false}>
    <ImageBackground
      resizeMode="cover"
      source={assets.backgrounds.splashLight}
      style={{ flex: 1 }}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: spacing["2xl"],
          paddingVertical: spacing["4xl"],
          gap: spacing["2xl"],
        }}
      >
        <AppBadge
          icon={<AppIcon color="brand.gold" name="sparkles-outline" size={13} />}
          label="تهيئة برّاق"
          tone="gold"
        />
        <View style={{ alignItems: "center", gap: spacing.lg }}>
          <GemCluster size={116} />
          <Image
            resizeMode="contain"
            source={assets.logos.primary}
            style={{ width: 188, height: 104 }}
          />
        </View>
        <View style={{ alignItems: "center", gap: spacing.sm }}>
          <AppText align="center" variant="body">
            نجهّز تجربة البداية ورفقاء {APP_BRAND.arabicName} لرحلة تعلم أكثر وضوحًا وهدوءًا.
          </AppText>
          <AppLoading label="جارٍ تجهيز الرفقاء..." size="small" />
        </View>
      </View>
    </ImageBackground>
  </AppScreen>
);
