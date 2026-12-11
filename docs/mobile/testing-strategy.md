# Estrategia de pruebas móvil

- Componentes y contratos del Design System: Jest + React Native Testing Library, con umbral independiente mínimo de 95%.
- Servicios/adapters de feature: pruebas unitarias deterministas junto al módulo; `homeStaticRepository` verifica sus datos simulados.
- Hooks: pruebas de transiciones loading/success/error y sustitución de repositorios cuando se introduzca comportamiento remoto adicional.
- Arquitectura: revisión estática de entry points, imports entre features, dependencia del dominio y exclusión del catálogo del bundle de producción.
- Integración: se reservará para networking/backend real y no se simula en esta fase.

Las pruebas deben validar comportamiento observable, usar doubles tipados y evitar datos personales o médicos reales. No se ejecuta `db:setup` ni ninguna operación de base de datos.

