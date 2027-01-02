# Arquitectura móvil

## Decisión

MediAlert Mobile usa una arquitectura modular por features con principios pragmáticos de Clean Architecture. Expo Router define rutas y compone la aplicación; las implementaciones viven en `src/features` y el Design System permanece independiente.

```text
apps/mobile/
├── app/                         # entry points de Expo Router, sin lógica de pantalla
├── src/
│   ├── application/             # providers y composición del navigator
│   ├── design-system/           # primitives, tokens y layouts reutilizables
│   └── features/
│       ├── authentication/      # presentación de los flujos existentes
│       ├── consent/             # consentimiento informado antes de recolectar datos
│       ├── creation/            # placeholder de creación existente
│       ├── failures/            # estados compartidos de conexión y servidor, y llamada al 123
│       ├── onboarding/          # bienvenida de primer uso: presentation, application y data
│       ├── location/            # ubicación del dispositivo: presentation, application y data
│       ├── patient/             # inicio del paciente con SOS: presentation, application y data
│       └── emergencies/         # solicitud de ayuda: presentation, application y data
```

No se añadieron `core`, `shared`, casos de uso, entidades ni contenedores de DI sin consumidores reales. Networking, localization y autenticación real quedan para sus fases correspondientes. El único almacenamiento local es la preferencia de bienvenida de `onboarding` (AsyncStorage, sin datos personales).

## Dirección de dependencias

Las rutas dependen de entry points públicos de features. La presentación puede consumir Design System y contratos de su feature. `patient/data` implementa los ports de `patient/application`, mientras `patient/application` recibe los repositorios por parámetro; `onboarding` sigue el mismo patrón con `WelcomePreferenceRepository`. El Design System no depende de Application, Features, backend ni dominio.

El backend continúa siendo una aplicación independiente; mobile solo podrá integrarse mediante contratos API futuros.

## Composition Root

`app/_layout.tsx` conserva la inicialización de Splash Screen y delega providers a `application/providers/AppProviders.tsx` mediante el entry point `src/application/index.ts`. `application/navigation/RootNavigator.tsx` concentra la configuración global de Expo Router. Los providers no contienen estado de negocio.

## Decisiones y nomenclatura

Las decisiones de arquitectura del frontend están en [`decisions/`](decisions/README.md) y la nomenclatura de archivos y símbolos en [`naming-conventions.md`](naming-conventions.md). Mientras un ADR esté en estado `Proposed`, este documento describe el estado actual del código.
