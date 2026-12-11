import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Avatar, Badge, Button, Icon, LoadingSkeleton, SegmentedControl, SelectTile, StateView, Surface, Switch, TabBar, TextField } from '..';
import { CatalogSection } from './CatalogSection';
import { borderWidths, elevation, opacity, primitiveColors, radii, semanticColors, spacing, typography } from '../tokens';

export function DesignSystemCatalog() {
  const [segment, setSegment] = useState('Una');
  const [selected, setSelected] = useState(false);
  const [checked, setChecked] = useState(true);
  const [tab, setTab] = useState('home');
  const [value, setValue] = useState('');

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <CatalogSection title="Design System"><AppText tone="textMuted">Catálogo interno de tokens y componentes reales.</AppText></CatalogSection>
      <CatalogSection title="Paleta primitiva"><View style={styles.swatches}>{Object.entries(primitiveColors).flatMap(([group, values]) => typeof values === 'string' ? [] : Object.entries(values).map(([step, color]) => <View key={`${group}-${step}`} style={[styles.swatch, { backgroundColor: color }]} accessibilityLabel={`${group} ${step}`} />))}</View></CatalogSection>
      <CatalogSection title="Colores semánticos"><View style={styles.swatches}>{Object.entries(semanticColors).map(([name, color]) => <View key={name} style={[styles.semanticSwatch, { backgroundColor: color }]} accessibilityLabel={name} />)}</View></CatalogSection>
      <CatalogSection title="Tipografía">{Object.keys(typography).map((variant) => <AppText key={variant} variant={variant as keyof typeof typography}>{variant}</AppText>)}</CatalogSection>
      <CatalogSection title="Fundamentos"><AppText tone="textMuted">Spacing: {Object.values(spacing).join(' · ')}</AppText><AppText tone="textMuted">Radii: {Object.values(radii).join(' · ')}</AppText><AppText tone="textMuted">Bordes: {Object.values(borderWidths).join(' · ')}</AppText><AppText tone="textMuted">Opacidad: {Object.values(opacity).join(' · ')}</AppText><View style={[styles.elevationSample, elevation.low]} /></CatalogSection>
      <CatalogSection title="Iconografía"><View style={styles.iconRow}>{(['add', 'medical', 'notifications', 'shield', 'warning', 'checkmark'] as const).map((name) => <Icon key={name} name={name} accessibilityLabel={name} size={24} />)}</View></CatalogSection>
      <CatalogSection title="Buttons"><Surface><Button label="Primary" fullWidth /><Button label="SOS" variant="sos" fullWidth /><Button label="Secondary" variant="secondary" fullWidth /><Button label="Outline" variant="outline" fullWidth /><Button label="Ghost" variant="ghost" fullWidth /><Button label="Danger" variant="danger" fullWidth /><Button label="Loading" loading fullWidth /></Surface></CatalogSection>
      <CatalogSection title="Controls"><Surface><View style={styles.row}><Badge label="Activo" tone="ok" /><Badge label="Atención" tone="warn" /><Avatar initials="MA" /></View><Switch checked={checked} accessibilityLabel="Activar notificaciones" onChange={setChecked} /><SegmentedControl options={['Una', 'Dos']} value={segment} onChange={setSegment} /><SelectTile label="Opción seleccionable" selected={selected} onPress={() => setSelected((current) => !current)} /><TextField label="Campo" value={value} onChangeText={setValue} placeholder="Escribe aquí" hint="Texto de ayuda" /><LoadingSkeleton width="60%" /></Surface></CatalogSection>
      <CatalogSection title="Navigation"><TabBar items={[{ id: 'home', label: 'Inicio', icon: 'home' }, { id: 'profile', label: 'Perfil', icon: 'person' }]} selectedId={tab} onSelect={setTab} /></CatalogSection>
      <CatalogSection title="States"><StateView title="Estado vacío" description="No hay información disponible." /></CatalogSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xxl, padding: spacing.lg },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  swatch: { width: 28, height: 28, borderRadius: radii.sm },
  semanticSwatch: { width: 48, height: 28, borderRadius: radii.sm, borderWidth: 1, borderColor: semanticColors.border },
  iconRow: { flexDirection: 'row', gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  elevationSample: { height: 48, backgroundColor: semanticColors.surface, borderRadius: radii.md },
});
