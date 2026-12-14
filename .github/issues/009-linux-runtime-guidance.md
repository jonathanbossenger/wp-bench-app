---
id: WPBA-009
title: "Linux: guide the user to install Docker or Podman"
labels: [container-runtime, setup]
milestone: "M2 Setup"
depends_on: [WPBA-006]
---
## Summary
Installing system packages on Linux needs root, so the app shows install steps instead of installing.

## Tasks
- [ ] Detect distro (`/etc/os-release`).
- [ ] Show copy-paste commands for Debian/Ubuntu, Fedora, Arch (podman or docker), including docker group or rootless notes.
- [ ] "Check again" button.

## Acceptance criteria
- After following the steps, the wizard detects a ready runtime without restarting the app.
