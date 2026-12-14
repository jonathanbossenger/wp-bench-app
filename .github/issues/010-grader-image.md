---
id: WPBA-010
title: "Build the grader image with streamed logs"
labels: [setup, container-runtime]
milestone: "M2 Setup"
depends_on: [WPBA-005, WPBA-006]
---
## Summary
Build `runtime/` from the pinned wp-bench into an image tagged per wp-bench version.

## Tasks
- [ ] `docker build -t wp-bench-grader:<wpbench-version> runtime/` with streamed log output.
- [ ] Record the image ID; rebuild when wp-bench version changes or image is missing.
- [ ] Use the tag in generated run configs (`grader.image`).

## Acceptance criteria
- Image builds on all three OSes with Docker and with Podman; re-running skips the build when present.
