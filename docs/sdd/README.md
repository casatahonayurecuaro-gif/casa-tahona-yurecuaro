# Especificaciones Casa Tahona

SDD significa Specification Driven Development: el contrato funcional, de datos y de aceptación precede a cada cambio. Es un método de trabajo, complementado por la arquitectura por capas de este proyecto.

## Orden de lectura

1. [Alcance y paridad](scope.md).
2. [Arquitectura](architecture.md).
3. [Decisión de extracción](../adr/0001-extraction.md).
4. Especificación del módulo en `modules/` y [trazabilidad](traceability.json).
5. [Verificación](verification.md) y [operación y nube](../operations.md).

## Proceso para futuros cambios

1. Abrir `changes/AAAA-MM-DD-nombre.md` a partir de [la plantilla](change-template.md).
2. Identificar los requisitos CT afectados, comportamiento actual y deseado, datos y permisos.
3. Actualizar la especificación y criterios de aceptación antes de implementar.
4. Crear una migración nueva si cambia el contrato persistido. No editar migraciones ya desplegadas.
5. Implementar el cambio en la capa adecuada; conservar los servicios públicos usados por las pantallas.
6. Probar los casos de aceptación y regresión; registrar evidencia real y limitaciones.
7. Actualizar trazabilidad, decisiones y guía operativa cuando corresponda.

Las especificaciones distinguen reglas extraídas del original de decisiones del nuevo proyecto. Una prueba de renderizado no demuestra todos los flujos de un módulo.
