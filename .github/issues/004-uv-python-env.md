---
id: WPBA-004
title: "Bundle uv and create the managed Python environment"
labels: [setup]
milestone: "M2 Setup"
depends_on: [WPBA-002]
---
## Summary
Ship the `uv` binary for each OS/arch and use it to install Python and wp-bench's dependencies into app data, so users don't need Python.

## Tasks
- [ ] Script to fetch pinned uv release binaries into `resources/bin/<platform>-<arch>/` at build time (checksums verified).
- [ ] `src/main/setup/uv.ts`: resolve the bundled uv; `uv python install 3.12`; `uv venv`; `uv pip install -e <wp-bench>/python`.
- [ ] Stream command output to the renderer.
- [ ] Idempotent: skip steps already done; repair if venv is broken.

## Acceptance criteria
- On a clean machine with no Python, the app produces a venv where `wp-bench --help` runs.
