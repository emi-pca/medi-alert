# Component usage

Import from `@/design-system` or the public Design System index. Prefer semantic props and composition over custom wrappers.

```tsx
<Button label="Continuar" variant="primary" size="lg" fullWidth onPress={submit} />
<TextField label="Correo electrónico" keyboardType="email-address" />
<Icon name="medical" accessibilityLabel="Emergencia" />
<AppText variant="headline" tone="textMuted">Descripción</AppText>
```

Use `loading` and `disabled` states rather than disabling events manually. Keep one primary action per screen. Do not place API calls, navigation policy, or domain transitions inside Design System components.
