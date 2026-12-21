import React from "react";
import { AppErrorState } from "../../../components/ui";
import type { AIJob } from "../types";
export const AIJobErrorState = ({ onRetry }: { job: AIJob; onRetry: () => void }) => <AppErrorState compact description="تعذر إكمال المهمة. راجع المصدر قبل طلب محاولة جديدة." onAction={onRetry} title="تعذر إكمال المهمة" />;
