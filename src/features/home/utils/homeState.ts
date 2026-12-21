export type HomeMode = "loading" | "new" | "returning" | "unknown";

type Count = { isLoading: boolean; isError: boolean; count: number | undefined };

/**
 * A student is "new" only when we positively know they have no plan and no quiz.
 * A failed or still-loading request never counts as "zero": that would show the
 * first-use screen to a returning student during an outage.
 */
export const resolveHomeMode = (plans: Count, quizzes: Count): HomeMode => {
  if (plans.isLoading || quizzes.isLoading) return "loading";
  if (plans.isError || quizzes.isError) return "unknown";
  if ((plans.count ?? 0) === 0 && (quizzes.count ?? 0) === 0) return "new";
  return "returning";
};

export const firstNameOf = (fullName: string | null | undefined): string => {
  const first = fullName?.trim().split(/\s+/)[0];
  return first ? first : "";
};

export const greetingFor = (firstName: string): string =>
  firstName ? `أهلًا ${firstName}` : "أهلًا بك";
