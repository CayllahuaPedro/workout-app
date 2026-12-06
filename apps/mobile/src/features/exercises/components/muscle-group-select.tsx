import type { StyleProp, ViewStyle } from 'react-native';
import { MUSCLE_GROUPS, type MuscleGroup } from '../../../db/schema';
import { SelectField } from '../../../ui/select-field';
import { formatMuscleGroup } from '../vocabulary';

interface MuscleGroupSelectProps {
  value: MuscleGroup | undefined;
  onChange(value: MuscleGroup | undefined): void;
  allowAll: boolean;
  style?: StyleProp<ViewStyle>;
}

export function MuscleGroupSelect({ value, onChange, allowAll, style }: MuscleGroupSelectProps) {
  return (
    <SelectField
      title="Muscle group"
      options={MUSCLE_GROUPS}
      value={value}
      onChange={onChange}
      formatLabel={formatMuscleGroup}
      allLabel={allowAll ? 'All muscles' : undefined}
      placeholder="Choose muscle group"
      style={style}
    />
  );
}
