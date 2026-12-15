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

## Marca del negocio

El logo completo conserva la rueda de tahona, los rayos, el arco y la leyenda «Vinos y Licores». En fondos oscuros utiliza marfil y dorado. El símbolo pequeño reduce los ornamentos y se usa en el menú. La pestaña y el acceso directo del navegador usan el símbolo sobre marfil para mantener contraste.

| Color de marca | Valor | Aplicación |
| --- | --- | --- |
| Borgoña profundo | `#321B2C` | Fondo del acceso y estructura del símbolo |
| Borgoña | `#7F244B` | Botones principales |
| Dorado | `#C4A16A` | Rayos y detalles de la marca |
| Marfil | `#F6EBDD` | Letras sobre oscuro y fondo del ícono |

Los textos operativos y acciones conservan colores de alto contraste. El dorado se reserva a los elementos de la marca. En el acceso de escritorio el logo completo está centrado en el panel oscuro, ocupa el 80 % del ancho y se limita por la altura de la ventana. En móvil aparece en el encabezado, sobre el formulario.

Los archivos de uso están en `public/brand/`. Los PNG del logo y símbolo tienen canal alfa. El ícono de aplicación usa fondo marfil para conservar su lectura en pestañas claras y oscuras.
