import type { FirstLectureServices, LectureSummary } from "./FirstLectureScreen";

const example: LectureSummary = {
  title: "مقدمة في علم الخلية",
  points: [
    { id: "cell", text: "الخلية هي الوحدة الأساسية للحياة.", page: 2 },
    { id: "nucleus", text: "تنظّم النواة نشاط الخلية وتحفظ مادتها الوراثية.", page: 2 },
    { id: "membrane", text: "يضبط الغشاء الخلوي مرور المواد بين الخلية ومحيطها.", page: 3 },
  ],
  cards: [
    { id: "cell", question: "ما الوحدة الأساسية للحياة؟", answer: "الخلية." },
    { id: "nucleus", question: "ما دور النواة؟", answer: "تحفظ المادة الوراثية وتنظّم نشاط الخلية." },
  ],
  topics: ["مفهوم الخلية", "دور النواة", "وظيفة الغشاء الخلوي"],
};

const wait = (milliseconds: number) => new Promise(resolve => setTimeout(resolve, milliseconds));

export const previewLectureServices: Omit<FirstLectureServices, "pickFile"> = {
  async summarize(_source, detail) {
    await wait(480);
    if (detail === "قصير") return { ...example, points: example.points.slice(0, 2) };
    if (detail === "مفصّل") {
      return {
        ...example,
        points: [
          ...example.points,
          { id: "specialization", text: "يختلف تركيب الخلية بحسب الوظيفة التي تؤديها.", page: 3 },
        ],
      };
    }
    return example;
  },
  async createPlan(summary, days, dailyMinutes) {
    await wait(350);
    return Array.from({ length: days }, (_, index) => {
      const topics = summary.topics.filter((_, topicIndex) => topicIndex % days === index);
      return {
        id: "review-" + (index + 1),
        day: index + 1,
        minutes: dailyMinutes,
        title: topics.length ? "راجع " + topics.join(" و") : "اختبر نفسك ببطاقات المحاضرة",
      };
    });
  },
};
