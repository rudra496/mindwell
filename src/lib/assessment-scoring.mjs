/** @param {unknown} token */
export function getScoreFromAnswerToken(token) {
  if (typeof token !== "string" || !/^\d+:\d+:\d+$/.test(token)) return 0;

  const [questionId, optionIndex, rawScore] = token.split(":").map(Number);
  if (
    !Number.isSafeInteger(questionId)
    || questionId < 1
    || !Number.isSafeInteger(optionIndex)
    || optionIndex < 0
    || !Number.isSafeInteger(rawScore)
    || rawScore < 0
  ) {
    return 0;
  }

  return rawScore;
}

/** @param {readonly unknown[]} tokens @param {unknown} maxScore */
export function calculateAssessmentScore(tokens, maxScore) {
  if (typeof maxScore !== "number" || !Number.isSafeInteger(maxScore) || maxScore < 0) return 0;

  return tokens.reduce(
    (total, token) => Math.min(maxScore, total + getScoreFromAnswerToken(token)),
    0,
  );
}

/**
 * @param {string} assessmentSlug
 * @param {Record<number, string | undefined>} answers
 * @param {string} severity
 */
export function shouldShowCrisisSupport(assessmentSlug, answers, severity) {
  return severity === "Severe"
    || (assessmentSlug.toLowerCase() === "phq-9" && getScoreFromAnswerToken(answers[9]) > 0);
}