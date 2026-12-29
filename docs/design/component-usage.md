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

`Toast` shows a brief, non-blocking message on a dark floating surface: `<Toast tone="warning" icon="wifiOff" title="Sin conexión" description="Reintentando…" action={{ label: 'Reintentar', onPress: retry }} />`. Tones are `info` (default), `success`, `warning`, and `error`, each with a default icon that `icon` can replace. The feature supplies every text, decides when the toast is rendered, positions it, and removes it; the Design System has no toast queue or timer yet. Keep the title short and use `action` only for one optional follow-up.

`SosButton` is the only way to ask for help on the patient home, once per screen: `<SosButton label="SOS" caption="…" onPress={…} />`. It has no disabled state, and `caption` must say what pressing it really does.

`StateScreen` replaces the whole screen with what happened and what to do about it: `<StateScreen icon="wifiOff" tone="warning" title="…" description="…" primary={{ label: 'Llamar al 123', onPress: call, variant: 'emergency' }} secondary={{ label: 'Reintentar', onPress: retry, loading: retrying }} />`. Tones are `neutral` (default), `info`, `warning`, and `error`. `busy` shows a spinner in place of the icon, and `header` takes a `TopBar` when there is a way back; the red button is reserved for `emergency` actions. It is announced to screen readers when it appears, and the message scrolls when large text does not fit. Use `StateView` for a state inside a screen.

Elevation is reserved for sheets and elements floating over the map; flat controls such as `SegmentedControl` do not use shadows. Screen layouts apply the 20 px margin from `layout.screenPadding`.

Use `loading` and `disabled` states rather than disabling events manually. Keep one primary action per screen. Do not place API calls, navigation policy, or domain transitions inside Design System components.
