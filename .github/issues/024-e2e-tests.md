---
id: WPBA-024
title: "End-to-end test suite"
labels: [testing]
milestone: "M7 Release"
depends_on: [WPBA-017, WPBA-021, WPBA-022]
---
## Summary
Cover the main user journey with Playwright for Electron.

## Tasks
- [ ] Clean profile → setup wizard → add provider → `--limit 2` run → results → upload to mock server → leaderboard shows it.
- [ ] Cancel mid-run → no labeled containers remain.
- [ ] Manual test matrix per OS documented: existing Docker, managed Podman, Linux guidance.

## Acceptance criteria
- E2E suite runs in CI (with a stubbed model provider where needed).
