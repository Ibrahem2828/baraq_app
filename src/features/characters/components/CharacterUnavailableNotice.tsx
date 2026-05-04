import React from "react";

import { AppEmptyState } from "../../../components/ui";
import { ImageSourcePropType } from "react-native";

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
}: CharacterUnavailableNoticeProps) => (
  <AppEmptyState
    actionLabel={actionLabel}
    description={description}
    imageSource={imageSource}
    onAction={onAction}
    title={title}
  />
);
