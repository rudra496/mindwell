export type AssessmentAnswers = Record<number, string | undefined>;
export declare function getScoreFromAnswerToken(token: unknown): number;
export declare function calculateAssessmentScore(tokens: readonly unknown[], maxScore: unknown): number;
export declare function shouldShowCrisisSupport(
  assessmentSlug: string,
  answers: AssessmentAnswers,
  severity: string,
): boolean;

export type Interpretation = { range: string; severity: string; description: string; recommendation: string };
export declare function getInterpretationForScore(
  score: number,
  interpretations: readonly Interpretation[],
): Interpretation;