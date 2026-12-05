import React from "react";
import { ImageSourcePropType, View } from "react-native";

import { AppEmptyState, AppIcon } from "../../../components/ui";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, withOpacity } from "../../../theme";

type CharacterUnavailableNoticeProps = {
  title: string;
  description: string;
  imageSource?: ImageSourcePropType;
  actionLabel: string;
  onAction: () => void;
};

export const CharacterUnavailableNotice = ({
  actionLabel,
  description,
  imageSource,
  onAction,
  title,
}: CharacterUnavailableNoticeProps) => {
  const { colors } = useAppTheme();

  return (
    <AppEmptyState
      actionLabel={actionLabel}
      description={description}
      illustration={
        imageSource ? undefined : (
          <View
            style={{
              width: 68,
              height: 68,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.full,
              backgroundColor: withOpacity(colors.text.muted, 16),
            }}
          >
            <AppIcon color="text.muted" name="lock-closed-outline" size={30} />
          </View>
        )
      }
      imageSource={imageSource}
      onAction={onAction}
      title={title}
    />
  );
};
