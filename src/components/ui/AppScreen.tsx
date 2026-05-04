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

import { useAppTheme } from "../../hooks/useAppTheme";
import { spacing } from "../../theme";

type AppScreenProps = PropsWithChildren<
  Omit<ViewProps, "style"> & {
    scroll?: boolean;
    safe?: boolean;
    backgroundColor?: string;
    contentContainerStyle?: ScrollViewProps["contentContainerStyle"];
    style?: StyleProp<ViewStyle>;
    padding?: boolean;
    edges?: Edge[];
  }
>;

const defaultPaddingStyle: ViewStyle = {
  paddingHorizontal: spacing.xl,
  paddingVertical: spacing.lg,
};

export const AppScreen = ({
  backgroundColor = "surface.background",
  children,
  contentContainerStyle,
  edges = ["top", "right", "bottom", "left"],
  padding = true,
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
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </Wrapper>
    );
  }

  if (safe) {
    return (
      <SafeAreaView edges={edges} {...rest} style={screenStyle}>
        {children}
      </SafeAreaView>
    );
  }

  return (
    <View {...rest} style={screenStyle}>
      {children}
    </View>
  );
};
