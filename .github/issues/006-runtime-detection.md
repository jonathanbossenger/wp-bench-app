---
id: WPBA-006
title: "Detect a working container runtime (Docker or Podman)"
labels: [container-runtime, setup]
milestone: "M2 Setup"
depends_on: [WPBA-001]
---
## Summary
Find a usable container runtime and report its state to the setup wizard.

## Tasks
- [ ] Look for `docker` and `podman` on PATH and in common install locations per OS.
- [ ] Health check (`docker info` / `podman info`, and `podman machine list` on mac/win).
- [ ] Report: not installed / installed but stopped / ready, plus host CPU and memory available to containers.
- [ ] Allow manual override of the binary path in Settings.

## Acceptance criteria
- Correct status shown for: Docker running, Docker stopped, Podman machine stopped, nothing installed.
