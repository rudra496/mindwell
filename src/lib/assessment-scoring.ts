export type Interpretation = {
  range: string
  severity: string
  description: string
  recommendation: string
}

/**
 * Pick the interpretation band for a score. Ranges in assessments.json use
 * three shapes: "min-max" (e.g. "5-9"), a single value ("1"), and an
 * open-ended floor ("4+"). The open-ended shape must not fall through to the
 * first band: ACE scores of 4-10 previously resolved to "No ACEs".
 */
export function getInterpretationForScore(
  score: number,
  interpretations: Interpretation[],
): Interpretation {
  for (const interp of interpretations) {
    const range = interp.range.trim()
    if (range.endsWith('+')) {
      const min = Number(range.slice(0, -1))
      if (!Number.isNaN(min) && score >= min) return interp
      continue
    }
    const parts = range.split('-').map(Number)
    if (parts.length === 2 && score >= parts[0] && score <= parts[1]) return interp
    if (parts.length === 1 && score === parts[0]) return interp
  }
  return interpretations[0]
}

/**
 * Whether the result screen should show crisis resources. PHQ-9 item 9
 * (thoughts of being better off dead / hurting yourself) needs follow-up at
 * any total score, so a low total must not hide it. Severity labels in the
 * data include "Moderately Severe", "Very Severe" and "Extreme", which an
 * exact === 'Severe' check missed.
 */
export function needsCrisisResources(
  slug: string,
  severity: string,
  numericAnswers: Record<number, number>,
): boolean {
  if (slug === 'phq-9' && (numericAnswers[9] ?? 0) > 0) return true
  return /severe|extreme/i.test(severity)
}
