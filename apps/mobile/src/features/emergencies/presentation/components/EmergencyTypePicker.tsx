import { StyleSheet, View } from 'react-native';
import { Icon, SelectTile, colors, sizing, spacing } from '@/design-system';
import type { EmergencyType } from '../../application/models/EmergencyModels';
import { emergencyTypes } from '../content/emergencyTypes';

/** Order of the Magic Patterns reference, two per row. */
const rows: EmergencyType[][] = [['unresponsive', 'breathing'], ['chestPain', 'accident'], ['seizure', 'diabetes'], ['other']];

export type EmergencyTypePickerProps = {
  value?: EmergencyType;
  onChange: (type: EmergencyType) => void;
};

export function EmergencyTypePicker({ value, onChange }: EmergencyTypePickerProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Tipo de emergencia" style={styles.grid}>
      {rows.map((types) => (
        <View key={types[0]} style={styles.row}>
          {types.map((type) => (
            <SelectTile
              key={type}
              label={emergencyTypes[type].label}
              selected={value === type}
              icon={<Icon name={emergencyTypes[type].icon} size={sizing.iconMedium} color={value === type ? colors.primaryAction : colors.ink600} />}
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
