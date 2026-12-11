# Accessibility

- Interactive controls expose roles and state (`button`, `switch`, `tab`, `radio`, disabled, selected, busy).
- Minimum touch targets use the 44-point token. Small visual buttons retain an accessible interactive area.
- Meaningful icons require labels; color is not the only signal for errors or critical states.
- `AppText` preserves React Native font scaling and text props.
- Error and loading states use text or semantic accessibility labels in addition to color.
- Focus, contrast, reduced motion, and screen-reader validation require device-level testing on iOS, Android, and Web.
