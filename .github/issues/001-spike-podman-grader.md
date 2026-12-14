---
id: WPBA-001
title: "Spike: run wp-bench grader under Podman via a docker shim"
labels: [spike, container-runtime]
milestone: "M1 Foundations"
depends_on: []
---
## Summary
wp-bench shells out to the literal `docker` CLI. We plan to offer Podman as a managed runtime when Docker is missing, exposed through a `docker` → `podman` shim. Before building on that, prove it works on all three OSes.

## Tasks
- [ ] List every `docker` invocation and flag in `python/wp_bench/environment.py` (`run -d --init --rm`, read-only rootfs, tmpfs, `--network none`, cap drop, memory/swap, pids limit, labels, `exec`, `inspect`, `logs`, `rm -f -v`).
- [ ] Build `runtime/` image with `podman build`.
- [ ] Run `wp-bench run --limit 2` with a shim dir prepended to PATH on macOS (podman machine), Windows (podman machine on WSL2), Linux (rootless podman).
- [ ] Record incompatibilities and workarounds.

## Acceptance criteria
- Written findings (in this issue) per OS: works / works with changes / blocked.
- If blocked, a proposed fallback (e.g. upstream `grader.container_cli` option in wp-bench, or require Docker).

## References
- wp-bench `python/wp_bench/environment.py` (~L274 `docker run`)
- wp-bench `runtime/Dockerfile`
