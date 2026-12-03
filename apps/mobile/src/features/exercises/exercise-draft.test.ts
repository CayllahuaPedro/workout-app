import { describe, expect, it } from 'vitest';
import { canSaveDraft, emptyDraft, resumeDraft } from './exercise-draft';

describe('exercise draft', () => {
  it('starts empty with barbell equipment', () => {
    expect(emptyDraft('Row')).toEqual({ name: 'Row', muscleGroup: undefined, equipment: 'barbell' });
    expect(emptyDraft()).toEqual({ name: '', muscleGroup: undefined, equipment: 'barbell' });
  });

  it('starts a new draft from the trimmed search when none exists', () => {
    expect(resumeDraft(undefined, '  curl ')).toEqual(emptyDraft('curl'));
  });

  it('resumes the existing draft instead of the search', () => {
    const existing = { name: 'Cable fly', muscleGroup: 'chest' as const, equipment: 'cable' as const };
    expect(resumeDraft(existing, 'other')).toBe(existing);
  });

  it('can be saved only with a name and a muscle group', () => {
    expect(canSaveDraft({ name: '  ', muscleGroup: 'back', equipment: 'barbell' })).toBe(false);
    expect(canSaveDraft({ name: 'Row', muscleGroup: undefined, equipment: 'barbell' })).toBe(false);
    expect(canSaveDraft({ name: 'Row', muscleGroup: 'back', equipment: 'barbell' })).toBe(true);
  });
});
