import React from "react";

import { AppBadge } from "../../../components/ui";
import type { StudyPlanStatus } from "../types";

const statusMeta: Record<
  StudyPlanStatus,
  { label: string; tone: React.ComponentProps<typeof AppBadge>["tone"] }
> = {
  draft: { label: "مسودة", tone: "neutral" },
  active: { label: "نشطة", tone: "success" },
  completed: { label: "مكتملة", tone: "blue" },
  cancelled: { label: "ملغاة", tone: "error" },
};

type StudyPlanStatusBadgeProps = {
  status: StudyPlanStatus;
};

export const StudyPlanStatusBadge = ({ status }: StudyPlanStatusBadgeProps) => {
  const meta = statusMeta[status];

  return <AppBadge label={meta.label} tone={meta.tone} />;
};
