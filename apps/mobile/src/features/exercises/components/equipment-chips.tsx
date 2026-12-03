import { EQUIPMENT, type Equipment } from '../../../db/schema';
import { FilterChips } from '../../../ui/filter-chips';

interface EquipmentChipsProps {
  value: Equipment | undefined;
  onChange(value: Equipment | undefined): void;
  allowAll: boolean;
}

export function EquipmentChips({ value, onChange, allowAll }: EquipmentChipsProps) {
  return <FilterChips options={EQUIPMENT} value={value} onChange={onChange} allowAll={allowAll} />;
}
