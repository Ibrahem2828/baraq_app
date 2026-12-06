import React, { PropsWithChildren } from "react";
import {
  ScrollView,
  ScrollViewProps,
  StyleProp,
  View,
  ViewProps,
  ViewStyle,
} from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";

import { AnimatedScreen, type AnimatedScreenVariant } from "../animated/AnimatedScreen";
import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing } from "../../theme";

export type AppScreenRefreshControl = ScrollViewProps["refreshControl"];

type AppScreenProps = PropsWithChildren<
  Omit<ViewProps, "style"> & {
    scroll?: boolean;
    safe?: boolean;
    backgroundColor?: string;
    contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
    style?: StyleProp<ViewStyle>;
    padding?: boolean;
    edges?: Edge[];
    /** Subtle fade/slide-in for the screen's content on mount. Defaults to on. */
    animate?: boolean;
    animateVariant?: AnimatedScreenVariant;
    refreshControl?: AppScreenRefreshControl;
  }
>;

const defaultPaddingStyle: ViewStyle = {
  paddingHorizontal: spacing.xl,
  paddingVertical: spacing.lg,
};

export const AppScreen = ({
  animate = true,
  animateVariant = "default",
  backgroundColor = "surface.background",
  children,
  contentContainerStyle,
  edges = ["top", "right", "bottom", "left"],
  padding = true,
  refreshControl,
  safe = true,
  scroll = false,
  style,
  ...rest
}: AppScreenProps) => {
  const { resolveColor } = useAppTheme();

  const baseStyle: ViewStyle = {
    flex: 1,
    backgroundColor: resolveColor(backgroundColor),
  };

  const screenStyle = [baseStyle, !scroll && padding ? defaultPaddingStyle : null, style];

  const content = animate ? (
    <AnimatedScreen style={scroll ? undefined : { flex: 1 }} variant={animateVariant}>
      {children}
    </AnimatedScreen>
  ) : (
    children
  );

  if (scroll) {
    const Wrapper = safe ? SafeAreaView : View;

    return (
      <Wrapper {...(safe ? { edges } : null)} style={[baseStyle, style]}>
        <ScrollView
          {...rest}
          contentContainerStyle={[
            {
              flexGrow: 1,
            },
            padding ? defaultPaddingStyle : null,
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      </Wrapper>
    );
  }

  if (safe) {
    return (
      <SafeAreaView edges={edges} {...rest} style={screenStyle}>
        {content}
      </SafeAreaView>
    );
  }

  return (
    <View {...rest} style={screenStyle}>
      {content}
    </View>
  );
};
