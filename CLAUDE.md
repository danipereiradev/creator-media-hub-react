# CLAUDE.md
- Stack: React 18 + TypeScript (strict), Vite, Tailwind 3, componentes al estilo shadcn/ui en `src/components/ui`, Vitest.
- Datos de ejemplo ficticios en `src/data.ts`: no uses nombres reales de personas ni de marcas.
- La lógica de negocio vive en `src/lib` como funciones puras (`score.ts`, `budget.ts`) con tests al lado.
- El estado de asignaciones está en `src/state.ts` (reducer). Las vistas no calculan negocio: llaman a `lib`.
- Antes de dar algo por terminado: `npm run typecheck`, `npm test` y `npm run build` en verde, y lista lo que no verificaste.
- Cambios pequeños: una rama por tarea, commits claros.
