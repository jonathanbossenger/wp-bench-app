---
id: WPBA-020
title: "Results server API contract and mock server"
labels: [server]
milestone: "M6 Server"
depends_on: [WPBA-003]
---
## Summary
The real server is TBD. Define the contract and build against a mock.

## Tasks
- [ ] `ResultsServer` interface + HTTP client in `src/main/server/client.ts`; base URL in Settings; bearer token support.
- [ ] Endpoints: `GET /v1/results?suite=&sort=&page=`, `GET /v1/results/{id}`, `POST /v1/results` (`{ results, app_version, wp_bench_version, host_profile }`).
- [ ] Document the contract (OpenAPI file in `docs/`).
- [ ] `mock-server/`: small Node server storing JSON files.

## Acceptance criteria
- Client tests pass against the mock server.
