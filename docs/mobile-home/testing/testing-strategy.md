# Estrategia de pruebas

## Prioridad inmediata

1. Unitarias de `AuthenticationService`, `UsersRepository`, guardia y filtros con mocks deterministas.
2. E2E de registro, confirmación, login, refresh, perfil y permisos por rol con Cognito/DB sustituidos por adapters de prueba.
3. Contract tests para errores, DTOs y endpoints consumidos por mobile.
4. Integration tests de Prisma con PostgreSQL efímero; nunca contra desarrollo compartido.
5. Mobile tests para Home: loading, refresh, error, acciones y navegación.

No existen tests en el ZIP, por lo que no se puede afirmar comportamiento ejecutado. `db:setup` queda excluido de toda validación automática por ser destructivo.

