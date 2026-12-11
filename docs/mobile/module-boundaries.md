# Límites de módulos

| Módulo | Responsabilidad | Puede conocer | No puede conocer |
|---|---|---|---|
| `app` | Rutas y composición Expo Router | entry points de Application y Features | detalles de implementación de pantallas |
| `application` | Providers y composición | Application APIs, navegación, Design System | reglas de negocio específicas |
| `features/*/presentation` | Render e interacción | Design System, contratos de la feature, navegación necesaria | Prisma, endpoints reales, secretos |
| `features/*/domain` | Contratos y reglas puras | tipos TypeScript propios | React, Expo, HTTP, storage, DTOs externos |
| `features/*/data` | Fuentes y adapters | contratos de dominio, datos simulados | componentes visuales |
| `design-system` | UI reutilizable y tokens | React Native, Expo compatible, tokens locales | features, backend, APIs, estados de dominio |

Una feature expone su API mediante `index.ts`. Los consumidores no importan archivos privados de otra feature.

