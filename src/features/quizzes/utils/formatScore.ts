const trimNumber = (value: string | number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(parsed) : String(value);
};

/**
 * "1 من 4" instead of "1.00 / 4.00". A slash between two numbers is reordered
 * by the bidirectional algorithm in an Arabic line and read back as "4 / 1";
 * the word keeps the order, and trailing ".00" is noise to a student.
 */
export const formatScore = (score: string | number, maxScore: string | number) =>
  `${trimNumber(score)} من ${trimNumber(maxScore)}`;
