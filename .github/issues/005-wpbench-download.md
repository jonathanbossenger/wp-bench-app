---
id: WPBA-005
title: "Download and pin a wp-bench release into app data"
labels: [setup]
milestone: "M2 Setup"
depends_on: [WPBA-002]
---
## Summary
Fetch a pinned version of `WordPress/wp-bench` (release tarball or commit archive) into `appData/wp-bench/<version>`.

## Tasks
- [ ] Pinned version + checksum in app config.
- [ ] Download, verify, extract; keep previous version until the new one is set up.
- [ ] "Check for updates" that compares against the latest release.
- [ ] Advanced setting: use an existing local checkout instead.

## Acceptance criteria
- Fresh install downloads and extracts wp-bench; re-running is a no-op.
