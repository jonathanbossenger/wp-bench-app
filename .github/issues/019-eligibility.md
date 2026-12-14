---
id: WPBA-019
title: "Submission eligibility checks"
labels: [results]
milestone: "M5 Results"
depends_on: [WPBA-018]
---
## Summary
Only official-style runs should be uploadable.

## Tasks
- [ ] Check: complete `.json` (not `.partial`), `runtime_isolation == reset_per_test`, `runtime_isolation_boundary == container_per_test`, full suite (no limit/test_ids/categories), no `continue_on_error` errors.
- [ ] Show the reasons a run is not eligible.

## Acceptance criteria
- Unit tests for each rule, using `test/fixtures/results-sample.json` (eligible) and copies of it modified in the test to break each rule.
