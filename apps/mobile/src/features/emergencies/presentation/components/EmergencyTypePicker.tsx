import { StyleSheet, View } from 'react-native';
import { Icon, SelectTile, colors, sizing, spacing, type IconName } from '@/design-system';
import type { EmergencyType } from '../../application/models/EmergencyModels';

type Option = { type: EmergencyType; label: string; icon: IconName };

/** Order, texts and icons of the Magic Patterns reference, two per row. */
const rows: Option[][] = [
  [{ type: 'unresponsive', label: 'No responde', icon: 'heartRate' }, { type: 'breathing', label: 'No puede respirar', icon: 'breathing' }],
  [{ type: 'chestPain', label: 'Dolor en el pecho', icon: 'activity' }, { type: 'accident', label: 'Accidente o caída', icon: 'bone' }],
  [{ type: 'seizure', label: 'Convulsión o desmayo', icon: 'brain' }, { type: 'diabetes', label: 'Crisis de diabetes', icon: 'bloodType' }],
  [{ type: 'other', label: 'Otro / No sé', icon: 'help' }],
];

export type EmergencyTypePickerProps = {
  value?: EmergencyType;
  onChange: (type: EmergencyType) => void;
};

export function EmergencyTypePicker({ value, onChange }: EmergencyTypePickerProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de emergencia" style={styles.grid}>
      {rows.map((options) => (
        <View key={options[0].type} style={styles.row}>
          {options.map(({ type, label, icon }) => (
            <SelectTile
              key={type}
              label={label}
              selected={value === type}
              icon={<Icon name={icon} size={sizing.iconMedium} color={value === type ? colors.primaryAction : colors.ink600} />}
              onPress={() => onChange(type)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
});
