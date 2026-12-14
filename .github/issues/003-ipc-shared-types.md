---
id: WPBA-003
title: "Typed IPC bridge and shared types, including the results JSON schema"
labels: [foundation]
milestone: "M1 Foundations"
depends_on: [WPBA-002]
---
## Summary
Define a typed IPC surface between renderer and main, and TypeScript types mirroring wp-bench's results JSON (`result_schema_version` 2.2, `scoring_version` 3.0).

## Tasks
- [ ] `src/shared/ipc.ts`: request/response and event channel types.
- [ ] `src/preload/index.ts`: expose a typed API via `contextBridge`.
- [ ] `src/shared/results.ts`: types for `metadata`, `models.<name>.{config, variant, scores, results[]}` and per-test records.
- [ ] Runtime validation (zod) for results files loaded from disk or the server.

## Acceptance criteria
- The real results file `test/fixtures/results-sample.json` parses and validates in a unit test.
