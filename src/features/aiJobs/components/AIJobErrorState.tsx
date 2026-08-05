import React from "react";
import { AppErrorState } from "../../../components/ui";
import type { AIJob } from "../types";
export const AIJobErrorState = ({ job, onRetry }: { job: AIJob; onRetry: () => void }) => <AppErrorState compact description={job.error_message || "حدث خلل أثناء تنفيذ المهمة. يمكنك المحاولة مرة أخرى من المصدر."} onAction={onRetry} title="تعذر إكمال المهمة" />;
