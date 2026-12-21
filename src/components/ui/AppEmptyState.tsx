import React from "react";
import {
  Image,
  ImageSourcePropType,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";

import { BaraqAnimatedPresence } from "../../design/motion";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { AppText } from "./AppText";

type AppEmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  imageSource?: ImageSourcePropType;
  illustration?: React.ReactNode;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const AppEmptyState = ({
  actionLabel,
  compact = false,
  description,
  illustration,
  imageSource,
  onAction,
  onSecondaryAction,
  secondaryActionLabel,
  style,
  title,
}: AppEmptyStateProps) => {
  const { colors } = useAppTheme();
  const imageSize = compact ? 96 : 156;

  return (
    <BaraqAnimatedPresence fromScale={0.985} fromY={10}>
    <AppCard padding={compact ? spacing.lg : spacing.xl} style={style} variant="muted">
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: compact ? spacing.md : spacing.lg,
        }}
      >
        {illustration ? (
          illustration
        ) : imageSource ? (
          <Image
            resizeMode="contain"
            source={imageSource}
            style={{
              width: imageSize,
              height: imageSize,
            }}
          />
        ) : (
          <View
            style={{
              width: compact ? 56 : 68,
              height: compact ? 56 : 68,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.full,
              backgroundColor: colors.surface.card,
            }}
          >
            <AppText variant="title" weight="bold">
              o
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

        {actionLabel && onAction ? (
          <View style={{ width: "100%", gap: spacing.sm }}>
            <AppButton fullWidth onPress={onAction} size={compact ? "sm" : "md"} title={actionLabel} variant="secondary" />
            {secondaryActionLabel && onSecondaryAction ? (
              <AppButton
                fullWidth
                onPress={onSecondaryAction}
                size={compact ? "sm" : "md"}
                title={secondaryActionLabel}
                variant="ghost"
              />
            ) : null}
          </View>
        ) : secondaryActionLabel && onSecondaryAction ? (
          <AppButton
            fullWidth
            onPress={onSecondaryAction}
            size={compact ? "sm" : "md"}
            title={secondaryActionLabel}
            variant="ghost"
          />
        ) : null}
      </View>
    </AppCard>
    </BaraqAnimatedPresence>
  );
};
