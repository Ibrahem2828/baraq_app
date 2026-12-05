import React, { PropsWithChildren } from "react";
import { ScrollViewProps, StyleProp, View, ViewStyle } from "react-native";
import type { AppScreenRefreshControl } from "../ui/AppScreen";
import { SafeAreaView } from "react-native-safe-area-context";

import { AnimatedScreen } from "../animated";
import { CHARACTER_BOTTOM_BAR_HEIGHT, CharacterBottomBar } from "../characters/CharacterBottomBar";
import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing } from "../../theme";
import { AppScreen, AppText } from "../ui";

type AppShellBackgroundVariant = "plain" | "home" | "quiz" | "character";

type AppShellProps = PropsWithChildren<{
  scroll?: boolean;
  backgroundColor?: string;
  backgroundVariant?: AppShellBackgroundVariant;
  contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
  style?: StyleProp<ViewStyle>;
  padding?: boolean;
  showCharacterBar?: boolean;
  title?: string;
  subtitle?: string;
  showTopHeader?: boolean;
  refreshControl?: AppScreenRefreshControl;
}>;

export const AppShell = ({
  backgroundColor,
  backgroundVariant = "plain",
  children,
  contentContainerStyle,
  padding = true,
  refreshControl,
  scroll = false,
  showCharacterBar = true,
  showTopHeader = false,
  style,
  subtitle,
  title,
}: AppShellProps) => {
  const { colors, resolveColor } = useAppTheme();

  const variantBackgrounds: Record<AppShellBackgroundVariant, string> = {
    plain: colors.surface.background,
    home: colors.surface.background,
    quiz: colors.surface.muted,
    character: colors.surface.background,
  };

  const resolvedBackground = backgroundColor
    ? resolveColor(backgroundColor)
    : variantBackgrounds[backgroundVariant];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: resolvedBackground,
      }}
    >
      <AppScreen
        backgroundColor={resolvedBackground}
        contentContainerStyle={[
          showCharacterBar
            ? {
                paddingBottom: CHARACTER_BOTTOM_BAR_HEIGHT + spacing["3xl"],
              }
            : {
                paddingBottom: spacing["2xl"],
              },
          contentContainerStyle,
        ]}
        padding={padding}
        refreshControl={refreshControl}
        scroll={scroll}
        style={style}
      >
        <AnimatedScreen
          style={{ flex: 1 }}
          variant={backgroundVariant === "quiz" ? "quiz" : backgroundVariant === "character" ? "character" : "default"}
        >
          {showTopHeader && title ? (
            <View style={{ gap: spacing.xs, marginBottom: spacing.lg }}>
              <AppText variant="h2" weight="bold">
                {title}
              </AppText>
              {subtitle ? (
                <AppText color="text.secondary" variant="bodySmall">
                  {subtitle}
                </AppText>
              ) : null}
            </View>
          ) : null}
          {children}
        </AnimatedScreen>
      </AppScreen>

      {showCharacterBar ? (
        <SafeAreaView
          edges={["bottom", "left", "right"]}
          pointerEvents="box-none"
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            left: 0,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.sm,
          }}
        >
          <CharacterBottomBar />
        </SafeAreaView>
      ) : null}
    </View>
  );
};
