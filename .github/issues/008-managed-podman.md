---
id: WPBA-008
title: "Managed Podman install and machine setup on macOS and Windows"
labels: [container-runtime, setup]
milestone: "M2 Setup"
depends_on: [WPBA-006, WPBA-007]
---
## Summary
Docker Desktop can't be redistributed. When no runtime is found, offer to download Podman (Apache-2.0) and set up its VM.

## Tasks
- [ ] Download the official Podman release for the platform on demand (verify checksum).
- [ ] `podman machine init` with CPU/memory sized from planned concurrency × container limits + headroom; `podman machine start`.
- [ ] Windows: detect missing WSL2 and show the `wsl --install` step (needs admin and a reboot).
- [ ] Start the machine automatically before runs if stopped.
- [ ] Settings to resize or remove the managed machine.

## Acceptance criteria
- On a clean macOS and Windows machine with no Docker, the wizard ends with a ready runtime.
