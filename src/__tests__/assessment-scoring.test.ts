import { describe, it, expect } from 'vitest';
import { getInterpretationForScore } from '@/lib/assessment-scoring';

const ace = [
  { range: '0', severity: 'No ACEs', description: '', recommendation: '' },
  { range: '1', severity: 'One ACE', description: '', recommendation: '' },
  { range: '2-3', severity: 'Multiple ACEs', description: '', recommendation: '' },
  { range: '4+', severity: 'High ACE Score', description: '', recommendation: '' },
];

const phq9 = [
  { range: '0-4', severity: 'Minimal', description: '', recommendation: '' },
  { range: '5-9', severity: 'Mild', description: '', recommendation: '' },
  { range: '10-14', severity: 'Moderate', description: '', recommendation: '' },
  { range: '15-19', severity: 'Moderately Severe', description: '', recommendation: '' },
  { range: '20-27', severity: 'Severe', description: '', recommendation: '' },
];

describe('getInterpretationForScore', () => {
  it('resolves open-ended "4+" ranges instead of falling back to the first band', () => {
    expect(getInterpretationForScore(4, ace).severity).toBe('High ACE Score');
    expect(getInterpretationForScore(10, ace).severity).toBe('High ACE Score');
    expect(getInterpretationForScore(0, ace).severity).toBe('No ACEs');
    expect(getInterpretationForScore(3, ace).severity).toBe('Multiple ACEs');
  });

  it('keeps PHQ-9 bands at the published cutoffs', () => {
    expect(getInterpretationForScore(4, phq9).severity).toBe('Minimal');
    expect(getInterpretationForScore(5, phq9).severity).toBe('Mild');
    expect(getInterpretationForScore(10, phq9).severity).toBe('Moderate');
    expect(getInterpretationForScore(15, phq9).severity).toBe('Moderately Severe');
    expect(getInterpretationForScore(20, phq9).severity).toBe('Severe');
  });
});
