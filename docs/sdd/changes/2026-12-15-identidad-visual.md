# Identidad visual de Casa Tahona

Estado de la identidad verificado en Cloudflare. Ajuste de posición del acceso verificado localmente.

## Requisitos afectados

CT-09.01 y presentación compartida de los módulos.

## Criterios de aceptación

El archivo aportado public/logo.jpeg sirve de referencia para conservar la rueda de tahona, el sol y el arco de la marca. Las versiones editadas tienen fondo transparente. El acceso centra la marca horizontal y verticalmente en el panel oscuro, con un ancho del 80 % limitado por la altura disponible. La vista de acceso muestra únicamente el logo del negocio en ese panel. El menú y la pestaña del navegador usan un símbolo legible en tamaños pequeños. La marca utiliza borgoña, dorado y marfil con variantes para fondos claros y oscuros.

## Implementación

Se generan versiones raster mediante la herramienta de edición de imágenes. Se documentan la paleta y los tamaños de uso en el sistema visual y se integran los archivos en el acceso, la navegación y los metadatos.

## Indicaciones de edición

Se utilizó la herramienta integrada ImageGen. Para el logo se solicitó conservar tahona, sol, arco y las palabras exactas «CASA», «TAHONA», «VINOS Y LICORES», retirar el disco oscuro y la textura y usar marfil y dorado sobre transparencia. Para el símbolo se pidió simplificar rueda y rayos en borgoña y dorado con transparencia. Para el ícono de aplicación se tomó el símbolo generado y se solicitó un fondo marfil sólido para mantener contraste en el navegador.

## Evidencia

La compilación Next.js terminó correctamente. Chrome comprobó el logo en escritorio y móvil, el ícono del menú, el favicon y el acceso autenticado a Configuración. Se verificó el canal alfa de los dos PNG transparentes. Las exportaciones de uso incluyen logo de 768 px, símbolo de 256 px, ícono de aplicación de 512 px, Apple de 180 px y favicon de 48 px.

El ajuste del acceso se comprobó en Chrome a 1800 × 945, 1440 × 600 y 375 × 812. El logo está centrado, ocupa el 80 % del ancho en escritorio cuando la altura lo permite y se adapta a ventanas bajas. El panel del acceso muestra solo la imagen del logo.
