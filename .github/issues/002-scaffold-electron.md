---
id: WPBA-002
title: "Scaffold Electron + React + TypeScript app"
labels: [foundation]
milestone: "M1 Foundations"
depends_on: []
---
## Summary
Create the app skeleton with electron-vite: main, preload and renderer processes, React + TypeScript, linting and Vitest.

## Tasks
- [ ] electron-vite project with `src/main`, `src/preload`, `src/renderer`, `src/shared`.
- [ ] ESLint, Prettier, TypeScript strict mode, Vitest.
- [ ] Context isolation on, node integration off, sandboxed renderer.
- [ ] Basic routing for pages: Setup, Providers, New Run, Run Progress, Results, Leaderboard, Settings.
- [ ] Decide on and add UI kit (evaluate `@wordpress/components`).

## Acceptance criteria
- `npm run dev` opens a window with navigation between empty pages.
- `npm test` and `npm run lint` pass in CI.
