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
import { AppBadge, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

type AuthFormShellProps = {
  badgeLabel?: string;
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
  previewAction,
  title,
}: AuthFormShellProps) => {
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
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: spacing.lg }}>
            <BaraqLogoMark align="flex-start" size="sm" showTagline />
            {badgeLabel ? <AppBadge label={badgeLabel} tone="blue" /> : null}
            <View style={{ gap: spacing.sm }}>
              <AppText variant="h1" weight="bold">
                {title}
              </AppText>
              <AppText color="text.secondary" variant="body">
                {description}
              </AppText>
            </View>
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
