<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Flujo SDD obligatorio del proyecto

Antes de cambiar lógica, leer `docs/sdd/README.md`, la especificación del módulo y `docs/sdd/architecture.md`. Documentar el requisito y aceptación, luego implementar y verificar. Mantener IDs CT y trazabilidad. Las migraciones desplegadas son inmutables. Nunca usar credenciales del proyecto original ni modificar aquel repositorio. La autorización del usuario de la sesión prevalece sobre este archivo. No ejecutar seeds o pruebas destructivas contra nube.
