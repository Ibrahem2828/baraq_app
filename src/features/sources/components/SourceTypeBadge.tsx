import React from "react";

import { AppBadge, AppIcon, type AppIconName } from "../../../components/ui";
import type { SourceType } from "../types";
import { getSourceTypeLabel } from "../utils/sourceFormatters";

type Props = {
  type: SourceType;
};

type SourceTypeVisual = {
  tone: React.ComponentProps<typeof AppBadge>["tone"];
  icon: AppIconName;
  color: string;
};

const visualByType: Record<SourceType, SourceTypeVisual> = {
  pdf: { tone: "red", icon: "document-text-outline", color: "brand.red" },
  text: { tone: "blue", icon: "reader-outline", color: "brand.blue" },
  image: { tone: "purple", icon: "image-outline", color: "brand.purple" },
  document: { tone: "green", icon: "document-outline", color: "brand.green" },
  presentation: { tone: "gold", icon: "easel-outline", color: "brand.gold" },
  audio: { tone: "primary", icon: "musical-notes-outline", color: "brand.primary" },
  link: { tone: "neutral", icon: "link-outline", color: "text.secondary" },
  other: { tone: "neutral", icon: "attach-outline", color: "text.secondary" },
};

/** Shared icon + tone lookup for a source type, reused by the source card and upload box. */
export const getSourceTypeVisual = (type: SourceType): SourceTypeVisual =>
  visualByType[type] ?? visualByType.other;

export const SourceTypeBadge = ({ type }: Props) => {
  const visual = getSourceTypeVisual(type);

  return (
    <AppBadge
      icon={<AppIcon color={visual.color} name={visual.icon} size={12} />}
      label={getSourceTypeLabel(type)}
      tone={visual.tone}
    />
  );
};
