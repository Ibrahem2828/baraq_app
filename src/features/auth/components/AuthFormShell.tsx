import React, { useCallback, useEffect, useRef, useState } from "react";
import { ImageBackground, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { assets } from "../../../assets/assets";
import { BaraqLogoMark } from "../../../components/brand";
import { FormFocusContext, type MeasureField } from "../../../components/forms/FormFocusContext";
import { AppIcon, AppIconName, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";

type AuthFormShellProps = {
  badgeLabel?: string;
  icon?: AppIconName;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  previewAction?: () => void;
};

export const AuthFormShell = ({ children, description, footer, icon, previewAction, title }: AuthFormShellProps) => {
  const { colors } = useAppTheme();
  const scroll = useRef<ScrollView>(null);
  const focusedTarget = useRef<MeasureField | null>(null);
  const scrollOffset = useRef(0);
  const keyboardTop = useRef<number | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const revealFocusedField = useCallback(() => {
    const target = focusedTarget.current;
    const top = keyboardTop.current ?? Keyboard.metrics()?.screenY;
    if (target == null || top == null) return;
    target((_x, y, _width, height) => {
      if (target !== focusedTarget.current) return;
      // The measured field wrapper includes its label and validation message.
      const overlap = y + height + 16 - top;
      if (overlap > 0) scroll.current?.scrollTo({ y: scrollOffset.current + overlap, animated: true });
    });
  }, []);
  const onFieldFocus = useCallback((target: MeasureField) => {
    focusedTarget.current = target;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(revealFocusedField, 300);
  }, [revealFocusedField]);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", (event) => {
      keyboardTop.current = event.endCoordinates.screenY;
      if (Platform.OS === "android") setKeyboardHeight(event.endCoordinates.height);
      if (timer.current) clearTimeout(timer.current);
      // Android may pan the focused input after keyboardDidShow. Measure after
      // that native adjustment, rather than scrolling against stale geometry.
      timer.current = setTimeout(revealFocusedField, 700);
    });
    const hide = Keyboard.addListener("keyboardDidHide", () => { keyboardTop.current = null; setKeyboardHeight(0); });
    return () => {
      show.remove();
      hide.remove();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [revealFocusedField]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ImageBackground imageStyle={{ opacity: 0.09 }} resizeMode="cover" source={assets.images.backgrounds.homeSoftGems} style={{ flex: 1 }}>
        <FormFocusContext.Provider value={onFieldFocus}>
          <ScrollView
            ref={scroll}
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing["4xl"] + keyboardHeight, gap: spacing.xl }}
            keyboardDismissMode={Platform.OS === "android" ? "none" : "on-drag"}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => {
              // Validation can expand the field after keyboardDidShow.
              if (keyboardTop.current != null) revealFocusedField();
            }}
            onScroll={(event) => { scrollOffset.current = event.nativeEvent.contentOffset.y; }}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            testID="auth-form-scroll"
          >
            <View style={{ gap: spacing.md }}>
              <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", justifyContent: "space-between" }}>
                <BaraqLogoMark align="flex-start" size="sm" />
                {icon ? <View style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: radius.full, backgroundColor: withOpacity(colors.brand.primary, 8) }}><AppIcon color="brand.primary" name={icon} size={21} /></View> : null}
              </View>
              <View style={{ gap: spacing.xs }}>
                <AppText variant="h2" weight="bold">{title}</AppText>
                <AppText color="text.secondary" variant="bodySmall">{description}</AppText>
              </View>
            </View>
            {children}
            {footer}
            {previewAction ? <Pressable onPress={previewAction}><AppText color="text.muted" variant="caption">فتح شاشة Design System Preview</AppText></Pressable> : null}
          </ScrollView>
        </FormFocusContext.Provider>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
};
