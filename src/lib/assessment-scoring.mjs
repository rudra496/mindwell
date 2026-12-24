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

/** @param {number} score @param {readonly { range: string }[]} interpretations */
export function getInterpretationForScore(score, interpretations) {
  for (const interp of interpretations) {
    // Open-ended floor such as "4+": the split below would read it as NaN.
    if (interp.range.endsWith("+") && score >= Number(interp.range.slice(0, -1))) return interp;
    const rangeParts = interp.range.split("-").map(Number);
    if (rangeParts.length === 2) {
      const [min, max] = rangeParts;
      if (score >= min && score <= max) return interp;
    } else if (rangeParts.length === 1 && score === rangeParts[0]) {
      return interp;
    }
  }
  return interpretations[0];
}