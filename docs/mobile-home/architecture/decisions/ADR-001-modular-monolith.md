# ADR-001: Mantener monolito modular

**Estado:** Propuesto  
**Fecha:** 2026-12-10

## Contexto

El backend ya es NestJS modular, pero hay capacidades incompletas y wiring inconsistente. Separar servicios ahora multiplicaría despliegues y contratos antes de estabilizar el dominio.

## Decisión

Mantener un monolito modular con límites de dependencia explícitos y adapters para Cognito/Prisma. Evaluar extracción solo después de métricas, pruebas y fronteras estables.

## Consecuencias

Menor coste operativo y transacciones simples; se requiere disciplina de módulos, contratos y observabilidad para evitar un monolito acoplado.

