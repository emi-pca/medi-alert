# Component usage

Import from `@/design-system` or the public Design System index. Prefer semantic props and composition over custom wrappers.

```tsx
<Button label="Continuar" variant="primary" size="lg" fullWidth onPress={submit} />
<TextField label="Correo electrónico" keyboardType="email-address" />
<Icon name="medical" accessibilityLabel="Emergencia" />
<IconButton icon="call" variant="brand" accessibilityLabel="Llamar al paramédico" />
<AppText variant="headline" tone="textMuted">Descripción</AppText>
```

`IconButton` takes a semantic `icon` and a required `accessibilityLabel`; the icon stays decorative so the label is the only announcement. Variants follow the reference: `soft` (default, muted fill) and `brand` (brand tint) sit on screen backgrounds, `surface` (white with elevation) floats over maps and media, and `plain` has no fill. All variants keep the 44 px touch target.

Elevation is reserved for sheets and elements floating over the map; flat controls such as `SegmentedControl` do not use shadows. Screen layouts apply the 20 px margin from `layout.screenPadding`.

Use `loading` and `disabled` states rather than disabling events manually. Keep one primary action per screen. Do not place API calls, navigation policy, or domain transitions inside Design System components.
