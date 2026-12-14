---
id: WPBA-023
title: "Packaging, signing and CI build matrix"
labels: [release]
milestone: "M7 Release"
depends_on: [WPBA-004]
---
## Summary
Ship installers for all three OSes.

## Tasks
- [ ] electron-builder: DMG (arm64 + x64, signed and notarized), NSIS (x64/arm64), AppImage + deb.
- [ ] Bundle uv per target via `extraResources`.
- [ ] GitHub Actions matrix build; artifacts on tagged releases.
- [ ] Auto-update via electron-updater (can follow later).

## Acceptance criteria
- Tagged build produces installable artifacts for each OS that launch the setup wizard.
