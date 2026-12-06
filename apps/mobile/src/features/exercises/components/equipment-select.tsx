import type { StyleProp, ViewStyle } from 'react-native';
import { EQUIPMENT, type Equipment } from '../../../db/schema';
import { SelectField } from '../../../ui/select-field';
import { useT } from '../../../i18n/use-language';

interface EquipmentSelectProps {
  value: Equipment | undefined;
  onChange(value: Equipment | undefined): void;
  allowAll: boolean;
  style?: StyleProp<ViewStyle>;
}

export function EquipmentSelect({ value, onChange, allowAll, style }: EquipmentSelectProps) {
  const t = useT();
  return (
    <SelectField
      title={t('exercises.equipment')}
      options={EQUIPMENT}
      value={value}
      onChange={onChange}
      formatLabel={(option) => t(`equipment.${option}`)}
      allLabel={allowAll ? t('exercises.allEquipment') : undefined}
      style={style}
    />
  );
}
