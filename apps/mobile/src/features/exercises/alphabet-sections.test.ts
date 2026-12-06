import { describe, expect, it } from 'vitest';
import { alphabetSections } from './alphabet-sections';

const label = (item: { name: string }) => item.name;

describe('alphabetSections', () => {
  it('groups items under their initial in alphabetical order', () => {
    const sections = alphabetSections([{ name: 'Curl' }, { name: 'ab wheel' }, { name: 'Arnold Press' }], label);
    expect(sections.map((s) => [s.title, s.data.map(label)])).toEqual([
      ['A', ['ab wheel', 'Arnold Press']],
      ['C', ['Curl']],
    ]);
  });

  it('ignores accents in the initial', () => {
    expect(alphabetSections([{ name: 'Élevación' }], label)[0]!.title).toBe('E');
  });

  it('puts names that start with a digit or symbol under #', () => {
    expect(alphabetSections([{ name: '3/4 Sit-Up' }, { name: 'Bench' }], label).map((s) => s.title)).toEqual(['#', 'B']);
  });
});
