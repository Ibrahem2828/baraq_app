import type { QuizQuestion } from "../../types";
import {
  buildSubmitAnswers,
  emptyAnswerState,
  getUnansweredPositions,
  isAnswered,
} from "../attemptAnswers";
import { getQuizStartBlockedReason } from "../quizStart";

const question = (id: number, question_type: QuizQuestion["question_type"]) =>
  ({ id, question_type, text: `q${id}`, choices: [], order: id, points: 1 }) as unknown as QuizQuestion;

const questions = [question(1, "mcq"), question(2, "short_answer"), question(3, "true_false")];

describe("attempt answers", () => {
  it("treats an empty choice or blank text as not answered", () => {
    expect(isAnswered(questions[0], emptyAnswerState(1))).toBe(false);
    expect(isAnswered(questions[1], { ...emptyAnswerState(2), text_answer: "   " })).toBe(false);
    expect(isAnswered(questions[0], { ...emptyAnswerState(1), selected_choice: 10 })).toBe(true);
    expect(isAnswered(questions[1], { ...emptyAnswerState(2), text_answer: "F = m a" })).toBe(true);
  });

  it("sends only answered questions, because the backend rejects an empty answer", () => {
    const answers = buildSubmitAnswers(questions, {
      1: { ...emptyAnswerState(1), selected_choice: 10 },
      2: emptyAnswerState(2),
      3: emptyAnswerState(3),
    });

    expect(answers).toEqual([{ question: 1, selected_choice: 10 }]);
  });

  it("lists the 1-based positions of unanswered questions in quiz order", () => {
    expect(
      getUnansweredPositions(questions, { 2: { ...emptyAnswerState(2), text_answer: "x" } }),
    ).toEqual([1, 3]);
  });
});

describe("quiz start guard", () => {
  it("explains why a quiz cannot be started", () => {
    expect(getQuizStartBlockedReason({ status: "published", questions_count: 4 })).toBeNull();
    expect(getQuizStartBlockedReason({ status: "draft", questions_count: 0 })).toContain("لا توجد أسئلة");
    expect(getQuizStartBlockedReason({ status: "draft", questions_count: 3 })).toContain("مسودة");
    expect(getQuizStartBlockedReason({ status: "archived", questions_count: 3 })).toContain("مؤرشف");
  });
});
