---
id: WPBA-017
title: "New-run form and run progress UI"
labels: [ui, runner]
milestone: "M4 Running"
depends_on: [WPBA-013, WPBA-014, WPBA-015, WPBA-016]
---
## Summary
Screens to configure and watch a run.

## Tasks
- [ ] Form: models, suite (`wp-core-v1` / `wp-cli-v1`), quick (limit + seed) vs full suite, categories, concurrency (warn when over host capacity), temperature, optional skill path.
- [ ] Progress view: overall and per-model progress, live pass rate, cost, latency, log panel, Cancel.

## Acceptance criteria
- A user can start, watch and cancel a run without leaving the app.
