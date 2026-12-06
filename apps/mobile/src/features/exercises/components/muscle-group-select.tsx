import type { StyleProp, ViewStyle } from 'react-native';
import { MUSCLE_GROUPS, type MuscleGroup } from '../../../db/schema';
import { SelectField } from '../../../ui/select-field';
import { useT } from '../../../i18n/use-language';

interface MuscleGroupSelectProps {
  value: MuscleGroup | undefined;
  onChange(value: MuscleGroup | undefined): void;
  allowAll: boolean;
  style?: StyleProp<ViewStyle>;
}

export function MuscleGroupSelect({ value, onChange, allowAll, style }: MuscleGroupSelectProps) {
  const t = useT();
  return (
    <SelectField
      title={t('exercises.muscleGroup')}
      options={MUSCLE_GROUPS}
      value={value}
      onChange={onChange}
      formatLabel={(option) => t(`muscle.${option}`)}
      allLabel={allowAll ? t('exercises.allMuscles') : undefined}
      placeholder={t('exercises.chooseMuscle')}
      style={style}
    />
  );
}
