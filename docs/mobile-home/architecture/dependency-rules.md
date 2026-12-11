# Reglas de dependencias

1. `presentation -> application -> domain`.
2. `application` depende de ports, no de Prisma, SDK Cognito o Express.
3. `infrastructure` implementa ports y puede depender de SDKs.
4. Un módulo de dominio no importa archivos internos de otro módulo; usa exports públicos.
5. DTOs HTTP no cruzan al dominio.
6. Prisma models no se retornan directamente desde controllers.
7. Integraciones compartidas no contienen reglas clínicas.
8. Las rutas no contienen lógica de negocio.
9. Todo permiso sensible se declara junto al caso de uso y se prueba.
10. Los contratos compartidos deben ser mínimos y versionables; no compartir entidades internas.

