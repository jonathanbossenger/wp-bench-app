---
id: WPBA-007
title: "docker → podman shim and PATH injection for wp-bench"
labels: [container-runtime]
milestone: "M2 Setup"
depends_on: [WPBA-001, WPBA-006]
---
## Summary
When Podman is the runtime, wp-bench must still find a `docker` command. Generate a shim and put it first on the child process PATH.

## Tasks
- [ ] Generate `appData/shim/docker` (`exec podman "$@"`) on macOS/Linux and `docker.cmd` on Windows.
- [ ] Prepend the shim dir to PATH for every wp-bench and image-build child process only (never system-wide).
- [ ] Apply any workarounds found in the spike.

## Acceptance criteria
- With only Podman installed, `wp-bench run --limit 2` started by the app succeeds.
