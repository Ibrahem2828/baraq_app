import React, { PropsWithChildren } from "react";
import { type PressableProps, type StyleProp, type ViewStyle } from "react-native";

import { BaraqPressable } from "../../design/motion";

type PressableScaleProps = PropsWithChildren<
  Omit<PressableProps, "style"> & {
    style?: PressableProps["style"];
    containerStyle?: StyleProp<ViewStyle>;
    scaleTo?: number;
    haptic?: boolean;
  }
>;

export const PressableScale = ({ children, ...props }: PressableScaleProps) => (
  <BaraqPressable {...props}>{children}</BaraqPressable>
);