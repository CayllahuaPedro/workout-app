import { describe, expect, it } from 'vitest';
import { fuzzyScore, normalizeSearch } from './fuzzy-search';

const bench = ['Barbell Bench Press - Medium Grip', 'Press de banca plano con barra', 'banco plano'];

describe('normalizeSearch', () => {
  it('drops accents, case, punctuation and extra spaces', () => {
    expect(normalizeSearch('  Jalón   al Pecho!- ')).toBe('jalon al pecho');
  });
});

describe('fuzzyScore', () => {
  it('matches a plain substring', () => {
    expect(fuzzyScore('bench', bench)).not.toBeNull();
  });

  it('ignores accents and case', () => {
    expect(fuzzyScore('JALON', ['Jalón al pecho'])).not.toBeNull();
  });

  it('tolerates a missing or extra space', () => {
    expect(fuzzyScore('benchpress', bench)).not.toBeNull();
    expect(fuzzyScore('ban co plano', bench)).not.toBeNull();
  });

  it('tolerates a typo in a word', () => {
    expect(fuzzyScore('bnech press', bench)).not.toBeNull();
    expect(fuzzyScore('banco palno', bench)).not.toBeNull();
    expect(fuzzyScore('sentadila', ['Sentadilla con barra'])).not.toBeNull();
  });

  it('matches words in any order', () => {
    expect(fuzzyScore('plano banco', bench)).not.toBeNull();
  });

  it('matches a word still being typed', () => {
    expect(fuzzyScore('bench pre', bench)).not.toBeNull();
  });

  it('rejects unrelated text', () => {
    expect(fuzzyScore('squat', bench)).toBeNull();
    expect(fuzzyScore('curl', ['Leg Press'])).toBeNull();
  });

  it('ranks exact matches above typo matches', () => {
    expect(fuzzyScore('bench press', bench)!).toBeLessThan(fuzzyScore('bnech press', bench)!);
  });

  it('does not let short words match by accident', () => {
    expect(fuzzyScore('row', ['Arnold Press'])).toBeNull();
  });
});
