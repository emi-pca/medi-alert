# Accessibility

- Interactive controls expose roles and state (`button`, `switch`, `tab`, `radio`, disabled, selected, busy).
- Minimum touch targets use the 44-point token. Small visual buttons retain an accessible interactive area.
- Meaningful icons require labels; color is not the only signal for errors or critical states.
- `AppText` preserves React Native font scaling and text props.
- Error and loading states use text or semantic accessibility labels in addition to color.
- `Toast` announces its title and description when it appears or its content changes (`AccessibilityInfo.announceForAccessibility` on iOS and Android; `role="status"`, or `role="alert"` for errors, on the web). Its action keeps the 44-point touch target.
- Animated components respect the system "reduce motion" setting: `Toast` fades and slides in with the motion tokens and appears without animation when reduce motion is on, including when the setting changes while it is visible.
- Focus, contrast, reduced motion, and screen-reader validation require device-level testing on iOS, Android, and Web.
