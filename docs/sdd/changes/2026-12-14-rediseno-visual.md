# Rediseño visual de Casa Tahona

Abarca el acceso, la navegación persistente y la presentación de los diez módulos CT. Los servicios, la base de datos, los permisos y las condiciones de cada operación conservan sus contratos actuales.

## Aceptación

- Cada módulo usa la misma jerarquía visual, campos, tablas y acciones, con color borgoña para acciones de marca y colores semánticos para estados.
- El menú móvil y los paneles de detalle admiten navegación con teclado. Los modales mantienen su foco y devuelven el foco a la acción que los abrió.
- La carga de módulo aparece como un skeleton que anticipa su estructura, con un aviso de carga solo para lectores de pantalla. El menú y la barra superior permanecen visibles. Los mensajes de validación conservan su texto, relación con el campo cuando corresponde y anuncio accesible.
- Las diez rutas siguen disponibles. A 375 px, las tablas anchas desplazan su contenido dentro de su contenedor. La navegación no remonta la barra superior ni el menú.

- En los diez módulos, la superficie principal se extiende hasta el borde inferior del área de trabajo cuando hay pocos datos. El contenido largo conserva su desplazamiento natural. En Caja, el catálogo y el carrito ocupan la altura disponible y el cobro queda al pie del panel. Las tablas conservan la altura habitual de sus filas.
- Al iniciar o recargar con una sesión existente, el placeholder conserva la forma del menú lateral, la barra superior y el contenido. Los placeholders son decorativos y no muestran datos de la cuenta antes de la validación.
- Al enfocar campos de texto, selectores y áreas de texto, se ve un solo contorno de dos píxeles. Los campos compuestos muestran el contorno en el borde del grupo. La navegación con teclado conserva un foco visible y los campos inválidos conservan su estado de error.
- En el acceso de escritorio, el logotipo, el nombre Casa Tahona y el texto de sucursal se alinean en la esquina inferior izquierda del panel oscuro. En móvil, la marca queda en el encabezado sobre el formulario.
