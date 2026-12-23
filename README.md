# Creator media hub

Prototipo de una plataforma de inversión en medios y creadores: campañas con presupuesto, catálogo de creadores, y un asistente que propone un plan con una puntuación explicable.

- Todos los datos son ficticios.
- El alcance es una estimación del prototipo (20 % de la audiencia por publicación).
- El asistente usa reglas con pesos visibles (`src/lib/score.ts`), sin modelo de lenguaje.

## Stack
React 18, TypeScript estricto, Vite, Tailwind, componentes al estilo shadcn/ui (escritos a mano en `src/components/ui`; `components.json` deja listo `npx shadcn@latest add ...`), Vitest.

## Scripts
```
npm install
npm run dev        # desarrollo
npm run typecheck  # tipos
npm test           # tests de la lógica
npm run build      # genera dist/
```

## Despliegue
`.github/workflows/deploy.yml` publica en GitHub Pages en cada push a `main` (tras tipos, tests y build). Actívalo en Settings → Pages → Source: GitHub Actions.

## Estructura
- `src/lib/score.ts`: puntuación y plan (función pura, con tests).
- `src/lib/budget.ts`: totales de campaña.
- `src/state.ts`: reducer de asignaciones.
- `src/components`: vistas y UI.
