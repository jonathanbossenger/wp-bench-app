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
- [x] List every `docker` invocation and flag in `python/wp_bench/environment.py` (`run -d --init --rm`, read-only rootfs, tmpfs, `--network none`, cap drop, memory/swap, pids limit, labels, `exec`, `inspect`, `logs`, `rm -f -v`).
- [ ] Build `runtime/` image with `podman build`.
- [ ] Run `wp-bench run --limit 2` with a shim dir prepended to PATH on macOS (podman machine), Windows (podman machine on WSL2), Linux (rootless podman).
- [ ] Record incompatibilities and workarounds.

## Acceptance criteria
- Written findings (in this issue) per OS: works / works with changes / blocked.
- If blocked, a proposed fallback (e.g. upstream `grader.container_cli` option in wp-bench, or require Docker).

## References
- wp-bench `python/wp_bench/environment.py` (~L274 `docker run`)
- wp-bench `runtime/Dockerfile`

## Findings (2026-12-14)

Source inspected at wp-bench commit [`24ce2436af6da87dfbf3f271c69a1ae26f9356e9`](https://github.com/WordPress/wp-bench/tree/24ce2436af6da87dfbf3f271c69a1ae26f9356e9). These are observations, not proof that the shim works on all platforms.

### Docker CLI inventory

[`environment.py`](https://github.com/WordPress/wp-bench/blob/24ce2436af6da87dfbf3f271c69a1ae26f9356e9/python/wp_bench/environment.py) invokes:

```text
docker image inspect --format {{.Id}} <image>
docker run -d --init --rm --name <name>
  --label org.wordpress.wp-bench.run=<run-id>
  --network none --cap-drop ALL --security-opt no-new-privileges --user www-data
  --read-only --tmpfs /tmp:rw,nosuid,nodev,size=64m
  --tmpfs /var/www/html:rw,nosuid,nodev,mode=1777,size=<filesystem-mb>m
  --cpus <cpus> --memory <memory-mb>m --memory-swap <memory-mb>m
  --pids-limit <pids> --env WP_CLI_CACHE_DIR=/tmp/wp-cli-cache --no-healthcheck
  [--entrypoint sleep] <image-id> [infinity]
docker rm -f -v <name>
docker inspect --format {{json .State}} <name>
docker logs --tail 30 <name>
docker exec <name> test -f /tmp/wp-bench-ready
docker exec -i <name> <command...>
docker ps -a --format {{.Names}} --filter name=<name>
docker run -d --init --name <name> <image>
docker start <name>
```

The first `run` is the isolated path; `--entrypoint sleep` and `infinity` are added when starting a reset container. The final `ps`, `run`, and `start` are for the shared diagnostic container. The `exec -i` path passes input on stdin. The image is built from [`runtime/`](https://github.com/WordPress/wp-bench/blob/24ce2436af6da87dfbf3f271c69a1ae26f9356e9/runtime/Dockerfile); it requires network access during the build.

### Platform results

| Platform | Status | Evidence / remaining work |
|---|---|---|
| Linux rootless | **Blocked in this sandbox** | Podman 4.9.3 pulled the base image, but `podman build -t wp-bench-grader:spike runtime/` failed at `RUN apk add --no-cache bash jq`. The inherited `DBUS_SESSION_BUS_ADDRESS` pointed to root's inaccessible bus; unsetting it and selecting `--cgroup-manager=cgroupfs` got past container creation, but Alpine repository DNS failed. Retrying the build with `--network host` also failed DNS. The grader image was not built, and `wp-bench run --limit 2` was not run: the CLI, configured model and provider credentials were not available. |
| macOS, Podman machine | **Blocked: not tested** | No macOS host or Podman machine was available. Image build, shim invocation, isolation and two-test benchmark remain unverified. |
| Windows, Podman machine on WSL2 | **Blocked: not tested** | No Windows/WSL2 host was available. Image build, `.cmd` shim invocation from Python, isolation and two-test benchmark remain unverified. |

On Linux, after unsetting the incorrect bus address and using `--cgroup-manager=cgroupfs`, a separate smoke test started the pulled `wordpress:cli-php8.2` base image with the isolated `run` flags above (default limits and `--entrypoint sleep`), inspected it, executed `id` as `www-data`, and removed it with `rm -f -v`. This only shows that those commands were accepted in this environment; it does not verify enforcement of limits, the grader image, readiness, reset, stdin, the shim or benchmark results.

**Fallback:** Do not rely on the managed Podman path until the full matrix passes. Offer a working Docker installation instead. If a reproducible CLI incompatibility remains, investigate an upstream `grader.container_cli` option or targeted upstream changes; selecting a CLI alone does not fix incompatible flags or semantics.

### Checks still needed

On each OS, use the pinned wp-bench source, a working provider configuration and credentials supplied only through the process environment. Start the Podman machine on macOS/Windows; on Linux use a normal rootless user session with working container DNS and delegated cgroups. Record OS, architecture, Podman version and machine/rootless configuration.

1. Build `podman build -t wp-bench-grader:dev runtime/` from the wp-bench root; expect a successful build.
2. Prepend a temporary shim directory to PATH for the benchmark process only: on macOS/Linux provide an executable `docker` that runs `exec podman "$@"`; on Windows provide a `docker.cmd` forwarding `%*` to `podman`. Verify Python can launch the Windows shim and arguments and exit codes are preserved.
3. Run `wp-bench run --config <config> --limit 2` with the shim and a configured model. Expect two graded results, successful setup/reset and cleanup with no leftover containers bearing `org.wordpress.wp-bench.run`. Check readiness, stdin, limits and failure/cleanup behavior; record any incompatibilities and workarounds without exposing provider keys.
