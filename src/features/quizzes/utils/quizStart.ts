import type { QuizStatus } from "../types";

/**
 * Why a quiz cannot be started yet, in the student's language, or null when it
 * can. The backend refuses both cases ("Only published quizzes can be
 * started." / "A quiz must contain at least one question…"), so the app says so
 * before the tap instead of after a failed request.
 */
export const getQuizStartBlockedReason = (quiz: {
  status: QuizStatus;
  questions_count: number;
}): string | null => {
  if (quiz.status === "archived") {
    return "هذا الاختبار مؤرشف ولا يمكن بدؤه.";
  }

  if (quiz.questions_count === 0) {
    return "لا توجد أسئلة في هذا الاختبار بعد، لذلك لا يمكن بدؤه.";
  }

  if (quiz.status !== "published") {
    return "هذا الاختبار ما زال مسودة ولم يُنشر بعد.";
  }

  return null;
};
