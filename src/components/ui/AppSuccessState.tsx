import React from "react";
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from "react-native";

import { FadeInView } from "../animated";
import { getDirectionalRow } from "../../config/rtl";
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
  if (compact) {
    // A confirmation, not a page: a small mark and one or two lines, with the action under them.
    return (
      <AppCard padding={spacing.md} style={style} variant="elevated">
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                width: 40,
                height: 40,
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
            <View style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="body" weight="semiBold">
                {title}
              </AppText>
              {description ? (
                <AppText color="text.secondary" variant="bodySmall">
                  {description}
                </AppText>
              ) : null}
            </View>
          </View>
          {action ? (
            <AppButton
              fullWidth
              onPress={action.onPress}
              size="sm"
              title={action.label}
              variant={action.variant ?? "primary"}
            />
          ) : null}
        </View>
      </AppCard>
    );
  }

  return (
    <AppCard padding={spacing.xl} style={style} variant="elevated">
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.lg,
        }}
      >
        {imageSource ? (
          <FadeInView fromScale={0.94}>
            <Image
              resizeMode="contain"
              source={imageSource}
              style={{
                width: 156,
                height: 156,
              }}
            />
          </FadeInView>
        ) : (
          <View
            style={{
              width: 68,
              height: 68,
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
          <AppText align="center" variant="title" weight="semiBold">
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
            size="md"
            title={action.label}
            variant={action.variant ?? "primary"}
          />
        ) : null}
      </View>
    </AppCard>
  );
};
