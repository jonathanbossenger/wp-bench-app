---
id: WPBA-014
title: "Generate per-run wp-bench.yaml and validate with --dry-run"
labels: [runner]
milestone: "M4 Running"
depends_on: [WPBA-003, WPBA-010, WPBA-012]
---
## Summary
Turn UI choices into a wp-bench config that matches `HarnessConfig` in `python/wp_bench/config.py`.

## Tasks
- [ ] Map: models, suite, limit/seed, test ids, categories, concurrency, temperature, skills, grader image and limits.
- [ ] Write to `appData/runs/<runId>/wp-bench.yaml` with output paths in that run dir.
- [ ] Validate with `wp-bench run --dry-run --config …`; use it to get the selected test count.

## Acceptance criteria
- Unit tests cover the mapping; generated configs pass `--dry-run`.
