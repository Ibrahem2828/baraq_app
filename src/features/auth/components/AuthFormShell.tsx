import React from "react";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";

import { assets } from "../../../assets/assets";
import { BaraqLogoMark } from "../../../components/brand";
import { AppBadge, AppIcon, AppIconName, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";
import { BaraqSectionHeader } from "../../../design/components";

type AuthFormShellProps = {
  badgeLabel?: string;
  icon?: AppIconName;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  previewAction?: () => void;
};

export const AuthFormShell = ({
  badgeLabel,
  children,
  description,
  footer,
  icon,
  previewAction,
  title,
}: AuthFormShellProps) => {
  const { colors } = useAppTheme();
  const keyboardBehavior = Platform.OS === "ios" ? "padding" : "height";

  return (
    <KeyboardAvoidingView
      behavior={keyboardBehavior}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      style={{ flex: 1 }}
    >
      <ImageBackground
        resizeMode="cover"
        source={assets.images.backgrounds.homeSoftGems}
        style={{ flex: 1 }}
        imageStyle={{ opacity: 0.16 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.lg,
            paddingBottom: spacing["4xl"],
            justifyContent: "center",
            gap: spacing["2xl"],
          }}
          keyboardDismissMode={Platform.OS === "android" ? "none" : "on-drag"}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          testID="auth-form-scroll"
        >
          <View style={{ gap: spacing.lg }}>
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <BaraqLogoMark align="flex-start" size="sm" showTagline />
              {icon ? (
                <View
                  style={{
                    width: 48,
                    height: 48,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: radius.full,
                    backgroundColor: withOpacity(colors.brand.primary, 12),
                  }}
                >
                  <AppIcon color="brand.primary" name={icon} size={22} />
                </View>
              ) : null}
            </View>
            {badgeLabel ? <AppBadge label={badgeLabel} tone="blue" /> : null}
            <BaraqSectionHeader description={description} title={title} />
          </View>

          {children}

          <View style={{ gap: spacing.md }}>
            {footer}
            {previewAction ? (
              <Pressable onPress={previewAction}>
                <AppText color="text.muted" variant="caption">
                  فتح شاشة Design System Preview
                </AppText>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
};
