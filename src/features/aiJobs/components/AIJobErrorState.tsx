import { ui } from "../../../config/language";
import React from "react";
import { AppErrorState } from "../../../components/ui";
import type { AIJob } from "../types";
export const AIJobErrorState = ({ onRetry }: { job: AIJob; onRetry: () => void }) => <AppErrorState compact description={ui("تعذر إكمال المهمة. راجع المصدر قبل طلب محاولة جديدة.")} onAction={onRetry} title={ui("تعذر إكمال المهمة")} />;
