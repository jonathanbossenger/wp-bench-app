---
id: WPBA-016
title: "Cancel runs cleanly and clean up leftover containers"
labels: [runner, container-runtime]
milestone: "M4 Running"
depends_on: [WPBA-015]
---
## Summary
wp-bench cleans up containers on Ctrl-C. The app must send the equivalent on every OS and offer cleanup after crashes.

## Tasks
- [ ] macOS/Linux: send SIGINT, escalate after a timeout.
- [ ] Windows: launch via a small Python wrapper that turns a stdin "stop" message into KeyboardInterrupt.
- [ ] "Clean up containers": `docker ps -a --filter label=org.wordpress.wp-bench.run` then `docker rm -f -v`.
- [ ] Offer cleanup on app start if labeled containers remain.

## Acceptance criteria
- Cancelling mid-run leaves no labeled containers on all three OSes.
