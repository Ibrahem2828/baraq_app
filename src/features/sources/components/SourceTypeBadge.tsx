import React from "react";

import { AppBadge } from "../../../components/ui";
import type { SourceType } from "../types";
import { getSourceTypeLabel } from "../utils/sourceFormatters";

type Props = {
  type: SourceType;
};

const toneByType: Record<SourceType, React.ComponentProps<typeof AppBadge>["tone"]> = {
  pdf: "red",
  text: "blue",
  image: "purple",
  document: "green",
  presentation: "gold",
  audio: "primary",
  link: "neutral",
  other: "neutral",
};

export const SourceTypeBadge = ({ type }: Props) => (
  <AppBadge label={getSourceTypeLabel(type)} tone={toneByType[type] ?? "neutral"} />
);
