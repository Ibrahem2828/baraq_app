import React from "react";

import { AppBadge } from "../../../components/ui";
import type { SourceStatus } from "../types";
import { getSourceStatusLabel } from "../utils/sourceFormatters";

type Props = {
  status: SourceStatus;
};

const toneByStatus: Record<SourceStatus, React.ComponentProps<typeof AppBadge>["tone"]> = {
  uploaded: "blue",
  processing: "gold",
  ready: "green",
  failed: "red",
};

export const SourceStatusBadge = ({ status }: Props) => (
  <AppBadge label={getSourceStatusLabel(status)} tone={toneByStatus[status] ?? "neutral"} />
);
