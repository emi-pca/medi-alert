# Manejo de errores

Las validaciones actuales de autenticación permanecen locales a sus pantallas para preservar el prototipo. No representan integración con Cognito ni errores HTTP.

`useHome` expone un estado discriminado `loading | success | error`, conserva las métricas previas durante un refresh y guarda la causa original dentro de `HomeLoadError` sin usarla como mensaje visible. La futura integración deberá separar errores técnicos, de dominio y desconocidos, con mensajes de presentación independientes y sin exponer causas sensibles.

No se registran tokens, contraseñas, datos médicos, ubicaciones ni información personal. No se añade un logger global sin consumidores ni política de redacción definida.

