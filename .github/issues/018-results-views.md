---
id: WPBA-018
title: "Local results store and results views"
labels: [ui, results]
milestone: "M5 Results"
depends_on: [WPBA-003, WPBA-015]
---
## Summary
List and inspect local runs.

## Tasks
- [ ] Index of runs in `appData/runs` (status, date, models, suite, scores).
- [ ] Detail: score cards per model, category breakdown, per-test table with generated code and grader feedback.
- [ ] Compare models across runs.
- [ ] Open folder / export JSON; import an existing results JSON.

## Acceptance criteria
- A real wp-bench results file (9 models × 350 tests) loads and renders responsively.
