import React, { PropsWithChildren, useEffect, useRef } from "react";
import { Animated, StyleProp, ViewStyle } from "react-native";

import { useMotion } from "../../hooks/useMotion";

type FadeInViewProps = PropsWithChildren<{
  delay?: number;
  duration?: number;
  fromY?: number;
  fromScale?: number;
  style?: StyleProp<ViewStyle>;
}>;

export const FadeInView = ({
  children,
  delay = 0,
  duration,
  fromScale = 1,
  fromY = 0,
  style,
}: FadeInViewProps) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(fromY)).current;
  const scale = useRef(new Animated.Value(fromScale)).current;
  const { motionEnabled, durations, easing } = useMotion();

  useEffect(() => {
    const run = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: motionEnabled ? duration ?? durations.normal : 0,
        delay: motionEnabled ? delay : 0,
        easing: easing.standard,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: motionEnabled ? duration ?? durations.normal : 0,
        delay: motionEnabled ? delay : 0,
        easing: easing.emphasized,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: motionEnabled ? duration ?? durations.normal : 0,
        delay: motionEnabled ? delay : 0,
        easing: easing.emphasized,
        useNativeDriver: true,
      }),
    ]);

    run.start();
  }, [delay, duration, durations.normal, easing.emphasized, easing.standard, motionEnabled, opacity, scale, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};
