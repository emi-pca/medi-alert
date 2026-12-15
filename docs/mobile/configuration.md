# Configuración

La configuración Expo permanece en `apps/mobile`. Las variables `EXPO_PUBLIC_*` se consideran públicas porque forman parte del bundle; no deben contener secretos. Las credenciales y archivos `.env` reales son locales y los ejemplos usan placeholders.

No existe todavía un cliente HTTP, almacenamiento seguro ni configuración de sesión móvil que requiera una capa `core`. Esas capacidades deberán introducirse con un consumidor, contrato, estrategia de seguridad y pruebas antes de centralizarse.

La propuesta del cliente HTTP y de `EXPO_PUBLIC_API_URL` está en [ADR-001](decisions/ADR-001-http-client.md), y la del almacenamiento seguro de la sesión en [ADR-002](decisions/ADR-002-session-storage.md) (ambos propuestos).
