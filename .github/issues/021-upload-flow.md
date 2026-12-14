---
id: WPBA-021
title: "Upload results with a preview"
labels: [server, ui]
milestone: "M6 Server"
depends_on: [WPBA-019, WPBA-020]
---
## Summary
Let users submit eligible runs.

## Tasks
- [ ] Preview dialog showing exactly what will be sent.
- [ ] Verify no secrets in payload (model `config` blocks, env, paths).
- [ ] Upload with progress and retry; store the returned id/URL on the run.

## Acceptance criteria
- Eligible run uploads to the mock server; ineligible runs cannot be uploaded.
