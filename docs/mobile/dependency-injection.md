# Inyección de dependencias

La estrategia actual es explícita y pequeña:

- contratos como `HomeRepository` se definen en `domain`;
- implementaciones como `homeStaticRepository` viven en `data`;
- `useHome(repository)` recibe la dependencia por parámetro y usa la fuente estática solo como default de composición;
- las pruebas pueden sustituir el repositorio con un double tipado;
- Application conoce la composición global, pero no se usa un service locator ni un contenedor externo.

Cuando exista networking real, una factory de aplicación podrá construir el repository HTTP y entregarlo al hook/caso de uso. No se agrega todavía un cliente HTTP ni un contenedor DI.

