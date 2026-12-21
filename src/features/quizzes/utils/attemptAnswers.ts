import type { QuizQuestion, SubmitAnswerRequest } from "../types";

export type AnswerState = {
  question: number;
  selected_choice: number | null;
  text_answer: string;
  dirty: boolean;
};

export const emptyAnswerState = (questionId: number): AnswerState => ({
  question: questionId,
  selected_choice: null,
  text_answer: "",
  dirty: false,
});

/**
 * The backend refuses an answer that has neither a choice nor text
 * ("Either selected_choice or text_answer must be provided."), so an empty
 * state is "not answered", not an answer to send.
 */
export const isAnswered = (question: QuizQuestion, state: AnswerState | undefined) => {
  if (!state) {
    return false;
  }

  return question.question_type === "short_answer"
    ? state.text_answer.trim().length > 0
    : state.selected_choice !== null;
};

export const toAnswerPayload = (
  question: QuizQuestion,
  state: AnswerState,
): SubmitAnswerRequest =>
  question.question_type === "short_answer"
    ? { question: question.id, text_answer: state.text_answer }
    : { question: question.id, selected_choice: state.selected_choice };

/** Only answered questions are sent; unanswered ones are left for the server to count. */
export const buildSubmitAnswers = (
  questions: QuizQuestion[],
  answersByQuestion: Record<number, AnswerState>,
): SubmitAnswerRequest[] =>
  questions
    .filter((question) => isAnswered(question, answersByQuestion[question.id]))
    .map((question) => toAnswerPayload(question, answersByQuestion[question.id]));

/** 1-based positions of the questions without an answer, in quiz order. */
export const getUnansweredPositions = (
  questions: QuizQuestion[],
  answersByQuestion: Record<number, AnswerState>,
) =>
  questions.flatMap((question, index) =>
    isAnswered(question, answersByQuestion[question.id]) ? [] : [index + 1],
  );
