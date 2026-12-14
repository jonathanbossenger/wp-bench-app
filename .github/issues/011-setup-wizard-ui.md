---
id: WPBA-011
title: "First-launch setup wizard UI"
labels: [ui, setup]
milestone: "M2 Setup"
depends_on: [WPBA-003, WPBA-004, WPBA-005, WPBA-006, WPBA-010]
---
## Summary
A checklist that walks through wp-bench download, Python env, container runtime and grader image, each with live status and a "Fix" action.

## Tasks
- [ ] Checklist with status per step and a collapsible log console.
- [ ] Retry and "Fix" actions wired to the main-process setup modules.
- [ ] Reachable later from Settings to re-check or repair.

## Acceptance criteria
- From a clean profile, a user can reach a ready state without using a terminal (except WSL2/Linux steps).
