# Casa Tahona · Yurécuaro

Proyecto independiente con Next.js App Router, TypeScript, Tailwind y Supabase. Incluye los diez módulos originales de Casa Tahona y un módulo de Configuración para administrar sucursales, roles y empleados por organización. El sistema origen permanece intacto.

## Ejecutar localmente

Requiere Node.js compatible con Next.js, Docker y npm.

```bash
npm ci
npm run supabase:start
npm run local:configure
npm run local:seed
npm run dev
```

Aplicación: http://localhost:3100 · Supabase Studio: http://localhost:56323

Ver acceso de prueba generado: `npm run local:access`. Solo se incluyen datos ficticios; claves y contraseña se guardan en archivos locales excluidos de Git.

## Documentación y pruebas

[Especificaciones SDD](docs/sdd/README.md) · [Arquitectura](docs/sdd/architecture.md) · [Configuración](docs/sdd/modules/settings.md) · [Operación y nube](docs/operations.md) · [Alcance y límites de paridad](docs/sdd/scope.md) · [Verificación](docs/sdd/verification.md)

```bash
npm run typecheck
npm test
npm run test:db
npm run test:configuration
npm run test:browser
npm run verify:contracts
npm run build
```

Las pruebas de integración requieren Supabase local y datos de prueba; el recorrido de navegador requiere la app en el puerto 3100 y Chrome/Chromium. No ejecutarlas contra producción.

Se conservaron las pantallas existentes. Las adaptaciones de autenticación, sucursales, auditoría, adjuntos y transacciones están documentadas; la base fue reconstruida desde los contratos disponibles y necesita comparar con el esquema remoto original para certificar paridad exhaustiva de sus triggers. WhatsApp e impresora requieren configuración final. Las credenciales de nube se incorporarán posteriormente sin cambiar el código de negocio.
