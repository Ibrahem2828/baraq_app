import React from "react";
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from "react-native";

import { FadeInView } from "../animated";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { AppText } from "./AppText";

type AppSuccessStateProps = {
  title: string;
  description?: string;
  imageSource?: ImageSourcePropType;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  action?: {
    label: string;
    onPress: () => void;
    variant?: React.ComponentProps<typeof AppButton>["variant"];
  };
};

export const AppSuccessState = ({
  action,
  compact = false,
  description,
  imageSource,
  style,
  title,
}: AppSuccessStateProps) => {
  const { colors } = useAppTheme();
  const imageSize = compact ? 96 : 156;

  return (
    <AppCard padding={compact ? spacing.lg : spacing.xl} style={style} variant="elevated">
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: compact ? spacing.md : spacing.lg,
        }}
      >
        {imageSource ? (
          <FadeInView fromScale={0.94}>
            <Image
              resizeMode="contain"
              source={imageSource}
              style={{
                width: imageSize,
                height: imageSize,
              }}
            />
          </FadeInView>
        ) : (
          <View
            style={{
              width: compact ? 56 : 68,
              height: compact ? 56 : 68,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.full,
              backgroundColor: colors.semantic.successLight,
            }}
          >
            <AppText color="semantic.success" variant="h3" weight="bold">
              +
            </AppText>
          </View>
        )}

        <View style={{ alignItems: "center", gap: spacing.xs }}>
          <AppText align="center" variant={compact ? "body" : "title"} weight="semiBold">
            {title}
          </AppText>
          {description ? (
            <AppText align="center" color="text.secondary" variant="bodySmall">
              {description}
            </AppText>
          ) : null}
        </View>

        {action ? (
          <AppButton
            fullWidth
            onPress={action.onPress}
            size={compact ? "sm" : "md"}
            title={action.label}
            variant={action.variant ?? "primary"}
          />
        ) : null}
      </View>
    </AppCard>
  );
};
