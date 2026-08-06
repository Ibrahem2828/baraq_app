import React, { PropsWithChildren } from "react";
import { type StyleProp, type ViewStyle } from "react-native";

import { BaraqAnimatedPresence } from "../../design/motion";

type FadeInViewProps = PropsWithChildren<{
  delay?: number;
  duration?: number;
  fromY?: number;
  fromScale?: number;
  style?: StyleProp<ViewStyle>;
}>;

export const FadeInView = ({ children, delay = 0, duration, fromScale = 1, fromY = 0, style }: FadeInViewProps) => (
  <BaraqAnimatedPresence delay={delay} duration={duration} fromScale={fromScale} fromY={fromY} style={style}>
    {children}
  </BaraqAnimatedPresence>
);