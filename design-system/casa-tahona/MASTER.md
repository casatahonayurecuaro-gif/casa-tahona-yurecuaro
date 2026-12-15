# Sistema visual de Casa Tahona

Consola operativa de venta, inventario y clientes. La jerarquía parte de superficies claras, bordes suaves, números tabulares y controles consistentes. El menú lateral mantiene el borgoña oscuro como ancla. La interfaz conserva Inter para texto operativo y reserva Georgia para la marca en el acceso.

| Función | Token |
| --- | --- |
| Acción principal | brand-700 `#7F244B` |
| Fondo de navegación | `--ui-sidebar` |
| Fondo general y superficie | `--ui-canvas`, `--ui-surface` |
| Texto, secundario, división | `--ui-ink`, `--ui-muted`, `--ui-border` |
| Éxito, atención, error | Esmeralda, ámbar y rojo con etiqueta e icono |

Usar Lucide para controles y navegación. Los botones y campos mantienen un anillo de foco visible. Las acciones de fila son compactas en escritorio y amplían su área en dispositivos táctiles. Usar `LoadingState` como skeleton durante la carga inicial, la navegación y las consultas. Las formas anticipan la estructura del contenido. El estado se anuncia a lectores de pantalla sin texto visible. Usar `ModalFrame` para overlays existentes y `Toast` para confirmaciones breves. El overlay mantiene las reglas de cierre de cada módulo. La animación dura 120–200 ms y respeta la preferencia de movimiento reducido.

Los detalles complejos conservan su contenido y controles en superficies desplazables. Las tablas conservan las columnas y se desplazan dentro de la superficie. Las validaciones mantienen los requisitos existentes y usan mensajes de campo o de formulario. Los avisos de consumo conservan los conteos y acceso directo.
