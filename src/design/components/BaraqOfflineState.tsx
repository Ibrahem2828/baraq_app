import { ui } from "../../config/language";
import React from "react";

import { AppEmptyState } from "../../components/ui/AppEmptyState";

type BaraqOfflineStateProps = {
  onRetry?: () => void;
};

export const BaraqOfflineState = ({ onRetry }: BaraqOfflineStateProps) => (
  <AppEmptyState
    actionLabel={onRetry ? ui("إعادة المحاولة") : undefined}
    description={ui("تحقق من اتصال الإنترنت ثم أعد المحاولة. ستبقى بياناتك الحالية ظاهرة.")}
    onAction={onRetry}
    title={ui("أنت غير متصل الآن")}
  />
);
