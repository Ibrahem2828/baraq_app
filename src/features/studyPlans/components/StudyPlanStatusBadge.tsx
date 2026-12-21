import React from "react";

import { AppBadge, AppIcon, type AppIconName } from "../../../components/ui";
import type { StudyPlanStatus } from "../types";

const statusMeta: Record<
  StudyPlanStatus,
  {
    label: string;
    tone: React.ComponentProps<typeof AppBadge>["tone"];
    icon: AppIconName;
    iconColor: string;
  }
> = {
  draft: { label: "مسودة", tone: "neutral", icon: "create-outline", iconColor: "text.secondary" },
  active: { label: "نشطة", tone: "success", icon: "play-circle-outline", iconColor: "semantic.success" },
  completed: {
    label: "مكتملة",
    tone: "blue",
    icon: "checkmark-circle-outline",
    iconColor: "brand.blue",
  },
  cancelled: { label: "ملغاة", tone: "error", icon: "close-circle-outline", iconColor: "semantic.error" },
};

type StudyPlanStatusBadgeProps = {
  status: StudyPlanStatus;
};

export const StudyPlanStatusBadge = ({ status }: StudyPlanStatusBadgeProps) => {
  const meta = statusMeta[status] ?? { label: status, tone: "neutral" as const, icon: "ellipse-outline" as const, iconColor: "text.secondary" };

  return (
    <AppBadge
      icon={<AppIcon color={meta.iconColor} name={meta.icon} size={12} />}
      label={meta.label}
      tone={meta.tone}
    />
  );
};
