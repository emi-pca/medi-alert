# Estrategia de pruebas móvil

- Componentes y contratos del Design System: Jest + React Native Testing Library, con umbral independiente mínimo de 95%.
- Servicios/adapters de feature: pruebas unitarias deterministas junto al módulo; los repositorios simulados de `patient` verifican que sus datos se reconozcan como de prueba.
- Hooks: pruebas de transiciones loading/success/error y sustitución de repositorios cuando se introduzca comportamiento remoto adicional.
- `useDeviceLocation`: cada acceso, permiso concedido y negado, regreso desde Ajustes, GPS apagado en segundo plano, tiempo agotado con reloj simulado, respuestas tardías, desmontaje y sustitución del repositorio. `locationDeviceRepository` se prueba con un double de `expo-location`; el GPS real se verifica en un dispositivo.
- `usePatientHome`: promesas controladas cubren la carga inicial, la falla de un dato sin afectar al otro, el reintento, latest-request-wins, el desmontaje y la sustitución del repositorio.
- `PatientHomeScreen`: SOS, ubicación, resumen médico y perfil sin registrar; el SOS y el 123 mientras nada ha cargado y sin conexión; y que el rojo solo aparezca en el SOS.
- Cliente HTTP: `createHttpClient` usa un `fetch` sustituible y cubre el mapeo de cada estado a su `kind`, el contrato de errores del backend, la falta de conexión, el tiempo límite con temporizadores simulados, la cabecera del token, el aviso de `401` y que los mensajes de error no incluyan cuerpos ni tokens. `resolveApiBaseUrl` cubre URL válidas, vacías e inválidas.
- Estados compartidos: `httpFailureReason` cubre cada `kind`; `StateScreen`, los tonos, las acciones y el anuncio al lector de pantalla; `ServiceFailureScreen`, el orden de las acciones, los textos con y sin emergencia activa, el reintento en curso y el dispositivo que no puede llamar; `useEmergencyCall` usa un `Linking` sustituido y nunca abre el teléfono.
- Sesión: `secureSessionStorage` usa un mock de `expo-secure-store` y verifica que solo se guardan los dos tokens y que una sesión parcial no cuenta; `createSessionManager` cubre restaurar con y sin tokens, renovación rechazada y transitoria, el reintento (éxito, nueva falla, rechazo, uno a la vez y con los tokens rotados), rol sin acceso, renovación anticipada, una sola renovación compartida, renovaciones obsoletas tras un nuevo inicio de sesión, el cierre de sesión (revoca y luego borra, borra aunque la revocación falle, descarta renovaciones pendientes y respeta un inicio de sesión posterior) y que no se escribe nada en consola; `SessionProvider` y `SessionGate` cubren la restauración al montar, la vista mientras restaura y la pantalla de sesión expirada con su vuelta a `/login`. El cliente HTTP cubre el token asíncrono y el único reintento después de un `401`.
- Navegación por rol: `routeAccess` cubre los grupos de cada estado de sesión. `RootNavigator.test.tsx` usa `renderRouter` de `expo-router/testing-library` con el `RootNavigator` y el `GroupNavigator` reales sobre rutas de reemplazo con el mismo árbol que `app/`: el paso del inicio de sesión al inicio de cada rol, el enlace a una ruta del otro rol o pública con sesión, el enlace a una ruta privada sin sesión o mientras se restaura, y la vuelta a lo público al terminar la sesión. Como la utilidad conserva la ruta del enlace abierto, esos casos verifican la pantalla visible.
- Authentication: `useSignIn` cubre éxito, rol que no coincide, rol sin acceso, errores tipados y desconocidos, reintento con los mismos datos, el último intento gana, desmontaje y sustitución del repositorio; `authStaticRepository` y `signInResponseMapper` cubren el contrato de `POST /sign-in` y la traducción de errores; `LoginScreen` cubre la validación local, el envío del rol y el documento, el mensaje de credenciales, los estados con reintento, el botón ocupado y las áreas táctiles de 44 pt.
- Onboarding: `useWelcomeGate` cubre primer uso, bienvenida vista, lectura fallida, respuestas tras desmontar y sustitución de repositorio; el repositorio usa el mock oficial de AsyncStorage y verifica que solo se guarda la bandera; `WelcomeEntryScreen` cubre la bienvenida, la redirección a `/login` y que la preferencia se guarde antes de navegar.
- Arquitectura: ESLint y `src/architecture/architecture-boundaries.test.js` verifican entry points, imports entre features, dependencia del dominio, que `core` no importe features, `application` ni el sistema de diseño, que la presentación no use el cliente HTTP ni el almacenamiento de sesión, ciclos del grafo local y exclusión del catálogo del bundle de producción.
- Integración: se reservará para networking/backend real y no se simula en esta fase.

## Cobertura

La cobertura se mide en dos alcances separados, cada uno con su configuración, su script y su reporte en `apps/mobile/coverage/`:

| Alcance | Qué mide | Configuración | Script | Umbral actual | Meta S4 |
| --- | --- | --- | --- | --- | --- |
| Design System | `src/design-system` (componentes, layouts, tipografía, tokens y tema; sin catálogo) | `jest.config.js` | `npm run test:design-system:coverage --workspace apps/mobile` | 95% en todas las métricas | 95% |
| Lógica móvil | `src/features`, `src/application` y `src/core` | `jest.logic.config.js` | `npm run test:logic:coverage --workspace apps/mobile` | Sentencias 89%, ramas 88%, funciones 84%, líneas 89% | 85% |

Los umbrales de la lógica son pisos tomados de la cobertura medida al crearlos (MAF-12): el estado actual pasa y la cobertura no puede bajar. Cada ticket que agregue pruebas sube los pisos hasta el valor medido, redondeado hacia abajo; MAF-51 lleva la lógica a la meta de 85%. Las rutas de `app/` son entradas delgadas y no se miden.

Las pruebas deben validar comportamiento observable, usar doubles tipados y evitar datos personales o médicos reales. No se ejecuta `db:setup` ni ninguna operación de base de datos.

