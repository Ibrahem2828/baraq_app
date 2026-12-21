import type { DifficultyChoice, QuestionTypeChoice, AITaskCharacter } from "../../utils/taskPayload";

export const taskCopy: Record<
  AITaskCharacter,
  { title: string; intro: string; output: string; action: string }
> = {
  fahes: {
    title: "اختبار من ملفاتك",
    intro: "فاحص يبني أسئلة من الملفات التي تختارها فقط.",
    output: "ستجد الاختبار في «اختباراتي» عند اكتماله.",
    action: "أنشئ الاختبار",
  },
  khota: {
    title: "خطة دراسية",
    intro: "خُطى يوزّع مهامك على الأيام حسب وقتك المتاح.",
    output: "ستجد الخطة في «خطّتي» عند اكتمالها.",
    action: "أنشئ الخطة",
  },
  rasheed: {
    title: "نصائح رشيد",
    intro: "رشيد يبني نصائحه من نتائج اختباراتك السابقة.",
    output: "ستجد النصائح في الرئيسية وفي «نصائح رشيد» عند اكتمالها.",
    action: "اطلب النصائح",
  },
};

export const questionTypeLabels: { value: QuestionTypeChoice; label: string }[] = [
  { value: "mcq", label: "اختيار من متعدد" },
  { value: "true_false", label: "صح أو خطأ" },
];

export const difficultyChoices: { value: DifficultyChoice; label: string }[] = [
  { value: "", label: "أي مستوى" },
  { value: "easy", label: "سهل" },
  { value: "medium", label: "متوسط" },
  { value: "hard", label: "صعب" },
];

export const planLengths = [
  { value: 7, label: "أسبوع" },
  { value: 14, label: "أسبوعان" },
  { value: 30, label: "شهر" },
];

export const dailyChoices = ["30", "45", "60", "90", "120"].map((value) => ({ value, label: value }));
export const sessionChoices = ["25", "45", "60"].map((value) => ({ value, label: value }));
