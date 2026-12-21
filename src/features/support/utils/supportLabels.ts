/** Ticket labels shown to the student; unknown values fall back to a neutral word, never the raw key. */
const categoryLabels: Record<string, string> = {
  technical: "تقني",
  account: "الحساب",
  billing: "الفوترة",
  content: "المحتوى",
  ai_result: "نتيجة ذكية",
  other: "أخرى",
};

export const supportCategoryLabel = (category: string) => categoryLabels[category] ?? "أخرى";

/** "رسالة واحدة", "رسالتان", "3 رسائل", "11 رسالة". */
export const formatMessageCount = (count: number) => {
  if (count === 1) return "رسالة واحدة";
  if (count === 2) return "رسالتان";
  if (count === 0) return "لا رسائل";
  return count <= 10 ? `${count} رسائل` : `${count} رسالة`;
};
