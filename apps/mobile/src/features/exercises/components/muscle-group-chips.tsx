import { MUSCLE_GROUPS, type MuscleGroup } from '../../../db/schema';
import { FilterChips } from '../../../ui/filter-chips';
import { formatMuscleGroup } from '../vocabulary';

interface MuscleGroupChipsProps {
  value: MuscleGroup | undefined;
  onChange(value: MuscleGroup | undefined): void;
  allowAll: boolean;
}

export function MuscleGroupChips({ value, onChange, allowAll }: MuscleGroupChipsProps) {
  return (
    <FilterChips options={MUSCLE_GROUPS} value={value} onChange={onChange} allowAll={allowAll} formatLabel={formatMuscleGroup} />
  );
}
