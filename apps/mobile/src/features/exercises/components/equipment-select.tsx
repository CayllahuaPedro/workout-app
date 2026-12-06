import type { StyleProp, ViewStyle } from 'react-native';
import { EQUIPMENT, type Equipment } from '../../../db/schema';
import { SelectField } from '../../../ui/select-field';
import { formatEquipment } from '../vocabulary';

interface EquipmentSelectProps {
  value: Equipment | undefined;
  onChange(value: Equipment | undefined): void;
  allowAll: boolean;
  style?: StyleProp<ViewStyle>;
}

export function EquipmentSelect({ value, onChange, allowAll, style }: EquipmentSelectProps) {
  return (
    <SelectField
      title="Equipment"
      options={EQUIPMENT}
      value={value}
      onChange={onChange}
      formatLabel={formatEquipment}
      allLabel={allowAll ? 'All equipment' : undefined}
      style={style}
    />
  );
}
