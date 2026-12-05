import React, { PropsWithChildren } from "react";
import { StyleProp, ViewStyle } from "react-native";

import { FadeInView } from "./FadeInView";

export type AnimatedScreenVariant = "default" | "quiz" | "character" | "result";

type AnimatedScreenProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  variant?: AnimatedScreenVariant;
}>;

const variantMap: Record<AnimatedScreenVariant, { fromY: number; fromScale: number }> = {
  default: { fromY: 14, fromScale: 1 },
  quiz: { fromY: 10, fromScale: 1 },
  character: { fromY: 18, fromScale: 0.985 },
  result: { fromY: 8, fromScale: 0.97 },
};

export const AnimatedScreen = ({
  children,
  style,
  variant = "default",
}: AnimatedScreenProps) => {
  const config = variantMap[variant];

  return (
    <FadeInView fromScale={config.fromScale} fromY={config.fromY} style={style}>
      {children}
    </FadeInView>
  );
};
