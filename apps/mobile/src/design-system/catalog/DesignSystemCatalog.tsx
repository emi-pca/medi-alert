import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Avatar, Badge, Button, Icon, IconButton, LoadingSkeleton, SegmentedControl, SelectTile, SosButton, StateScreen, StateView, Surface, Switch, TabBar, TextField, Toast, TopBar } from '..';
import { CatalogSection } from './CatalogSection';
import { borderWidths, elevation, opacity, primitiveColors, radii, semanticColors, spacing, typography } from '../tokens';
import { KeyboardForm, ScreenContainer, ScreenScroll } from '../layouts/Screen';
import { iconNames } from '../components/Icon';

export function DesignSystemCatalog() {
  const [segment, setSegment] = useState('Una');
  const [selected, setSelected] = useState(false);
  const [checked, setChecked] = useState(true);
  const [tab, setTab] = useState('home');
  const [value, setValue] = useState('');

  return (
    <ScreenContainer><ScreenScroll contentContainerStyle={styles.content}>
      <CatalogSection title="Design System"><AppText tone="textMuted">Catálogo interno de tokens y componentes reales.</AppText></CatalogSection>
      <CatalogSection title="Paleta primitiva"><View style={styles.swatches}>{Object.entries(primitiveColors).flatMap(([group, values]) => typeof values === 'string' ? [] : Object.entries(values).map(([step, color]) => <View key={`${group}-${step}`} style={[styles.swatch, { backgroundColor: color }]} accessibilityLabel={`${group} ${step}`} />))}</View></CatalogSection>
      <CatalogSection title="Colores semánticos"><View style={styles.swatches}>{Object.entries(semanticColors).map(([name, color]) => <View key={name} style={[styles.semanticSwatch, { backgroundColor: color }]} accessibilityLabel={name} />)}</View></CatalogSection>
      <CatalogSection title="Tipografía">{Object.keys(typography).map((variant) => <AppText key={variant} variant={variant as keyof typeof typography}>{variant}</AppText>)}</CatalogSection>
      <CatalogSection title="Fundamentos"><AppText tone="textMuted">Spacing: {Object.values(spacing).join(' · ')}</AppText><AppText tone="textMuted">Radii: {Object.values(radii).join(' · ')}</AppText><AppText tone="textMuted">Bordes: {Object.values(borderWidths).join(' · ')}</AppText><AppText tone="textMuted">Opacidad: {Object.values(opacity).join(' · ')}</AppText><View style={[styles.elevationSample, elevation.low]} /></CatalogSection>
      <CatalogSection title="Iconografía"><View style={styles.iconRow}>{(Object.keys(iconNames) as (keyof typeof iconNames)[]).map((name) => <Icon key={name} name={name} accessibilityLabel={name} size={24} />)}</View></CatalogSection>
      <CatalogSection title="Buttons"><Surface>{(['primary', 'sos', 'success', 'secondary', 'outline', 'ghost', 'danger'] as const).map((variant) => <View key={variant} style={styles.buttonGroup}><AppText variant="caption">{variant}</AppText><View style={styles.row}><Button label="Small" variant={variant} size="sm" /><Button label="Medium" variant={variant} size="md" /><Button label="Large" variant={variant} size="lg" /></View></View>)}<Button label="Disabled" disabled fullWidth /><Button label="Loading" loading fullWidth /></Surface></CatalogSection>
      <CatalogSection title="SosButton"><SosButton label="SOS" caption="Pedir ayuda" /></CatalogSection>
      <CatalogSection title="IconButton"><View style={styles.row}>{(['plain', 'soft', 'surface', 'brand'] as const).map((variant) => <IconButton key={variant} icon="call" variant={variant} accessibilityLabel={`Llamar (${variant})`} />)}<IconButton icon="call" disabled accessibilityLabel="Llamar (deshabilitado)" /></View></CatalogSection>
      <CatalogSection title="Controls"><Surface><View style={styles.row}><Badge label="Activo" tone="ok" /><Badge label="Atención" tone="warn" /><Avatar initials="MA" /></View><Switch checked={checked} accessibilityLabel="Activar notificaciones" onChange={setChecked} /><SegmentedControl options={['Una', 'Dos']} value={segment} onChange={setSegment} /><SelectTile label="Opción seleccionable" selected={selected} onPress={() => setSelected((current) => !current)} /><TextField label="Campo" value={value} onChangeText={setValue} placeholder="Escribe aquí" hint="Texto de ayuda" /><TextField label="Campo con error" value={value} onChangeText={setValue} error="Este valor requiere atención" /><LoadingSkeleton width="60%" /></Surface></CatalogSection>
      <CatalogSection title="Navigation"><TabBar items={[{ id: 'home', label: 'Inicio', icon: 'home' }, { id: 'profile', label: 'Perfil', icon: 'person' }]} selectedId={tab} onSelect={setTab} /></CatalogSection>
      <CatalogSection title="TopBar"><TopBar title="Título largo de ejemplo" onBack={() => undefined} backAccessibilityLabel="Volver" right={<Icon name="menu" accessibilityLabel="Más opciones" />} /><TopBar title="Título grande" large /></CatalogSection>
      <CatalogSection title="Layouts"><KeyboardForm><AppText>KeyboardForm reutilizable</AppText></KeyboardForm></CatalogSection>
      <CatalogSection title="Toast"><View style={styles.toasts}><Toast tone="info" icon="ambulance" title="Carlos está muy cerca" description="Llega en 1 min" action={{ label: 'Ver', onPress: () => undefined }} /><Toast tone="success" title="Cambios guardados" /><Toast tone="warning" icon="wifiOff" title="Sin conexión" description="Reintentando…" /><Toast tone="error" title="No se pudo enviar" description="Inténtalo de nuevo." action={{ label: 'Reintentar', onPress: () => undefined }} /></View></CatalogSection>
      <CatalogSection title="States"><StateView title="Estado vacío" description="No hay información disponible." /></CatalogSection>
      <CatalogSection title="StateScreen">{(['neutral', 'warning', 'error'] as const).map((tone) => <View key={tone} style={styles.stateScreen}><StateScreen icon={tone === 'neutral' ? 'lockClosed' : tone === 'warning' ? 'wifiOff' : 'serverError'} tone={tone} title={`Estado ${tone}`} description="Qué pasó y qué puede hacer la persona." primary={{ label: 'Acción principal', onPress: () => undefined, variant: tone === 'warning' ? 'emergency' : 'default' }} secondary={{ label: 'Acción secundaria', onPress: () => undefined }} /></View>)}</CatalogSection>
    </ScreenScroll></ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.xxl },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  swatch: { width: 28, height: 28, borderRadius: radii.sm },
  semanticSwatch: { width: 48, height: 28, borderRadius: radii.sm, borderWidth: 1, borderColor: semanticColors.border },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  buttonGroup: { gap: spacing.xs },
  stateScreen: { height: 520 },
  toasts: { gap: spacing.md },
  elevationSample: { height: 48, backgroundColor: semanticColors.surface, borderRadius: radii.md },
});
