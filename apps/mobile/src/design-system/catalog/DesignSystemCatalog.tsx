import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Avatar, Badge, Button, Icon, LoadingSkeleton, SegmentedControl, SelectTile, StateView, Surface, Switch, TextField } from '..';
import { primitiveColors, spacing, typography } from '../tokens';

export function DesignSystemCatalog() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <AppText variant="title1">Design System</AppText>
      <AppText tone="textMuted">Catálogo interno de tokens y componentes reales.</AppText>
      <AppText variant="title2">Paleta</AppText>
      <View style={styles.swatches}>{Object.entries(primitiveColors).flatMap(([group, values]) => typeof values === 'string' ? [] : Object.entries(values).map(([step, color]) => <View key={`${group}-${step}`} style={[styles.swatch, { backgroundColor: color }]} accessibilityLabel={`${group} ${step}`} />))}</View>
      <AppText variant="title2">Tipografía</AppText>
      {Object.keys(typography).map((variant) => <AppText key={variant} variant={variant as keyof typeof typography}>{variant}</AppText>)}
      <AppText variant="title2">Componentes</AppText>
      <Surface><Button label="Primary" fullWidth /><Button label="SOS" variant="sos" fullWidth /><Button label="Outline" variant="outline" fullWidth /><Button label="Cargando" loading fullWidth /></Surface>
      <Surface><View style={styles.row}><Badge label="Activo" tone="ok" /><Badge label="Atención" tone="warn" /><Avatar initials="MA" /></View><View style={styles.row}><Icon name="medical" accessibilityLabel="Emergencia" /><Switch checked onChange={() => undefined} /><LoadingSkeleton width="60%" /></View></Surface>
      <SegmentedControl options={['Una', 'Dos']} value="Una" />
      <SelectTile label="Opción seleccionable" selected />
      <TextField label="Campo" placeholder="Escribe aquí" />
      <StateView title="Estado vacío" description="No hay información disponible." />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, padding: spacing.lg },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  swatch: { width: 28, height: 28, borderRadius: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
});
