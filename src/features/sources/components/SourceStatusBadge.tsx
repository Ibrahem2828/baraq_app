import React from "react";

import { AppBadge, AppIcon, type AppIconName } from "../../../components/ui";
import type { SourceStatus } from "../types";
import { getSourceStatusLabel } from "../utils/sourceFormatters";

type Props = {
  status: SourceStatus;
};

type SourceStatusVisual = {
  tone: React.ComponentProps<typeof AppBadge>["tone"];
  icon: AppIconName;
  color: string;
};

const visualByStatus: Record<SourceStatus, SourceStatusVisual> = {
  uploaded: { tone: "blue", icon: "cloud-upload-outline", color: "brand.blue" },
  processing: { tone: "gold", icon: "sync-outline", color: "brand.gold" },
  ready: { tone: "green", icon: "checkmark-circle", color: "brand.green" },
  failed: { tone: "red", icon: "close-circle", color: "brand.red" },
};
const missingVisual: SourceStatusVisual = { tone: "neutral", icon: "help-circle-outline", color: "text.secondary" };

export const SourceStatusBadge = ({ status }: Props) => {
  const visual = visualByStatus[status] ?? missingVisual;

  return (
    <AppBadge
      icon={<AppIcon color={visual.color} name={visual.icon} size={12} />}
      label={getSourceStatusLabel(status)}
      tone={visual.tone}
    />
  );
};
