# Inyección de dependencias

La estrategia actual es explícita y pequeña:

- el port `HomeRepository` se define en `features/home/application/ports` porque Home todavía no tiene reglas de dominio reales;
- implementaciones como `homeStaticRepository` viven en `data`;
- `useHome(repository)` recibe la dependencia obligatoriamente;
- `application/composition/mobileDependencies.ts` selecciona la implementación estática en la frontera de composición;
- `WelcomePreferenceRepository` (feature Onboarding) sigue el mismo patrón: `app/index.tsx` entrega a `WelcomeEntryScreen` la implementación elegida en `mobileDependencies`;
- las pruebas pueden sustituir el repositorio con un double tipado;
- Application conoce la composición global, pero no se usa un service locator ni un contenedor externo.

Cuando exista networking real, una factory de aplicación reemplazará `homeStaticRepository` por un adapter HTTP que implemente el mismo port y entregará esa instancia al entry point de Home. No se agrega todavía un cliente HTTP ni un contenedor DI.

