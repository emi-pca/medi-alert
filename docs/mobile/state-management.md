# Estado

| Tipo de estado | Solución actual | Propietario |
|---|---|---|
| Campo, modal y selección de pantalla | `useState` | pantalla de autenticación |
| Temporizador de código | `useState` + `useEffect` | Recover Code |
| Métricas y loading de Home | hook `useHome` | feature Home |
| Navegación | Expo Router | Application / rutas |
| Estado remoto | No implementado | fase de integración |
| Estado persistido/global | No existe consumidor real | no se crea infraestructura |

No se introducen Redux, Zustand, TanStack Query, Context global ni múltiples flags globales. Home conserva `metrics`, `loading` y `refresh` para no alterar el comportamiento existente; la evolución a estados discriminados se hará junto con el contrato remoto real.

