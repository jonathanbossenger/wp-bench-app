---
id: WPBA-015
title: "Runner: spawn wp-bench and report live progress"
labels: [runner]
milestone: "M4 Running"
depends_on: [WPBA-007, WPBA-014]
---
## Summary
Run `wp-bench run` as a child process and stream progress to the UI.

## Tasks
- [ ] Spawn `<venv>/bin/wp-bench run --config …` with cwd = wp-bench checkout, provider env, shim PATH, `NO_COLOR`.
- [ ] Tail `results_<ts>.jsonl.partial`; parse each record for model, pass/fail, cost and latency.
- [ ] Total = selected tests × models (from dry-run).
- [ ] Capture stdout/stderr to a run log; detect completion via the final `.json`.
- [ ] Mark interrupted runs as incomplete.

## Acceptance criteria
- A `--limit 2` run shows progress to 100% and produces the results JSON in the run dir.
