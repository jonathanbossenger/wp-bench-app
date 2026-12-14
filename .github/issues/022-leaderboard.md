---
id: WPBA-022
title: "Public leaderboard view with offline cache"
labels: [server, ui]
milestone: "M6 Server"
depends_on: [WPBA-020]
---
## Summary
Browse public results from the server.

## Tasks
- [ ] Leaderboard: filter by suite, sort by score, show scoring/schema version and execution profile.
- [ ] Open a submission in the results detail view.
- [ ] Compare a public result with a local run.
- [ ] Cache the last fetch for offline viewing.

## Acceptance criteria
- Leaderboard loads from the mock server and still shows cached data offline.
