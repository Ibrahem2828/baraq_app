import React from "react";
import {
  Image,
  ImageSourcePropType,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";

import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { AppText } from "./AppText";

type AppErrorStateProps = {
  title: string;
  description?: string;
  message?: string;
  actionLabel?: string;
  retryLabel?: string;
  onAction?: () => void;
  onRetry?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  imageSource?: ImageSourcePropType;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const AppErrorState = ({
  actionLabel,
  compact = false,
  description,
  imageSource,
  message,
  onAction,
  onRetry,
  onSecondaryAction,
  retryLabel = "إعادة المحاولة",
  secondaryActionLabel,
  style,
  title,
}: AppErrorStateProps) => {
  const { colors } = useAppTheme();
  const resolvedDescription = description ?? message;
  const resolvedActionLabel = actionLabel ?? retryLabel;
  const resolvedOnAction = onAction ?? onRetry;
  const imageSize = compact ? 96 : 156;

  return (
    <AppCard padding={compact ? spacing.lg : spacing.xl} style={style} variant="outline">
      <View style={{ alignItems: "center", gap: compact ? spacing.md : spacing.lg }}>
        {imageSource ? (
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
              backgroundColor: colors.semantic.errorLight,
            }}
          >
            <AppText color="semantic.error" variant="h3" weight="bold">
              !
            </AppText>
          </View>
        )}

        <View style={{ alignItems: "center", gap: spacing.xs }}>
          <AppText align="center" variant={compact ? "body" : "title"} weight="semiBold">
            {title}
          </AppText>
          {resolvedDescription ? (
            <AppText align="center" color="text.secondary" variant="bodySmall">
              {resolvedDescription}
            </AppText>
          ) : null}
        </View>

        {resolvedActionLabel && resolvedOnAction ? (
          <View style={{ width: "100%", gap: spacing.sm }}>
            <AppButton
              fullWidth
              onPress={resolvedOnAction}
              size={compact ? "sm" : "md"}
              title={resolvedActionLabel}
              variant="danger"
            />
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
  );
};
