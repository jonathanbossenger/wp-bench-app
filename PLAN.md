# WP-Bench Desktop App — Plan

## Context
Running wp-bench today requires: Python ≥3.10 + venv, `pip install -e ./python`, a `.env` of provider keys, Docker, building the `wp-bench-grader:dev` image from `runtime/`, hand-editing `wp-bench.yaml`, and reading `output/results_*.json`. That's a lot of friction for people who just want to benchmark "their" AI. The goal is a cross-platform desktop app (macOS, Windows, Linux) in this repo that:
1. Sets everything up itself (wp-bench + Python via uv, and a container runtime if Docker is missing).
2. Lets the user connect their AI provider of choice and pick models.
3. Runs the benchmark with live progress and produces the results JSON.
4. Uploads results to, and fetches public results from, a server whose details are TBD.

Decisions made: **Electron + React/TypeScript**; **app-managed install via bundled uv**; **all three desktop OSes**; **try to provide Docker for the user** (see Container runtime).

## Key facts from wp-bench ([`WordPress/wp-bench`](https://github.com/WordPress/wp-bench), reviewed at commit `24ce243`)
Paths below are relative to a checkout of that repo: `git clone https://github.com/WordPress/wp-bench && git -C wp-bench checkout 24ce243`.
- CLI entry `wp-bench run` (`python/wp_bench/cli.py`), config in `python/wp_bench/config.py` (`HarnessConfig`, `ModelConfig`, `GraderConfig`, `RunConfig`). Example config: `wp-bench.example.yaml`.
- Model routing is purely via LiteLLM model strings (`ModelConfig.name`, e.g. `gpt-4o`, `gemini/...`, `claude-...`, `ollama/...`, `openrouter/...`). No `api_base` field; LiteLLM reads env vars (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `OLLAMA_API_BASE`, `OPENAI_API_BASE`…).
- Grader shells out to the **`docker` CLI** (`python/wp_bench/environment.py`: `docker run -d --init --rm …`, `docker image inspect`, `docker exec`, `docker rm -f -v`). Image built with `docker build -t wp-bench-grader:dev runtime/`.
- Streaming results: `output/results_<ts>.jsonl.partial` during the run → `results_<ts>.json` + `.jsonl` on completion. Result JSON (`result_schema_version` 2.2, `scoring_version` 3.0) has `metadata` (suite, grader limits, `runtime_isolation`, `execution_concurrency`, `runtime_image_id`, skills) and `models.<name>.{config, variant, scores{overall, correctness, execution_pass_rate, runtime, static_policy_pass_rate}, results[]}`.
- "Official" runs require `reset_per_test`, every test graded, and a recorded execution profile — the app can enforce/label this.
- Ctrl-C (SIGINT) triggers container cleanup; leftover containers are labeled `org.wordpress.wp-bench.run`.

## Architecture
```
wp-bench-app/
  package.json, electron-builder.yml, vite config, tsconfig
  resources/bin/<platform>/uv            # bundled uv binary per OS/arch
  src/main/                              # Electron main process (Node)
    setup/uv.ts            – locate bundled uv; `uv python install`, `uv venv`, `uv pip install`
    setup/wpbench.ts       – download pinned wp-bench release tarball (GitHub) into appData; upgrade path
    runtime/detect.ts      – find working `docker` or `podman`; health check (`docker info`)
    runtime/managed.ts     – managed Podman install + machine init/start (mac/win)
    runtime/shim.ts        – generate `docker` → `podman` shim dir prepended to child PATH
    runtime/image.ts       – build grader image from wp-bench/runtime, track image id
    providers/registry.ts  – provider definitions (id, label, env var(s), LiteLLM prefix, list-models URL)
    providers/secrets.ts   – keys encrypted with Electron safeStorage (OS keychain) in appData
    bench/config.ts        – write per-run wp-bench.yaml from UI choices
    bench/runner.ts        – spawn `wp-bench run`, env injection, cancel, partial-file tailing
    results/store.ts       – index of local runs (json files in appData/runs)
    server/client.ts       – ResultsServer interface + HTTP impl (base URL configurable)
    ipc.ts                 – typed IPC (contextBridge) surface
  src/preload/index.ts
  src/renderer/            # React UI (consider @wordpress/components for WP look)
    pages: Setup, Providers, NewRun, RunProgress, Results(local), Leaderboard(public), Settings
  src/shared/types.ts      # result schema types (mirrors results JSON), IPC types
```

### 1. Setup wizard (first launch)
Checklist with live status + "Fix" buttons:
1. **wp-bench**: download pinned release of `WordPress/wp-bench` into `appData/wp-bench/<version>` (pin in app config; "Check for updates" later).
2. **Python env**: `uv python install 3.12` → `uv venv` → `uv pip install -e ./python` (uv is a single static binary, MIT/Apache, bundled per OS/arch).
3. **Container runtime** (see below).
4. **Grader image**: `docker build -t wp-bench-grader:<wpbench-version> runtime/` with streamed build log.
All long steps stream logs into a collapsible console.

### 2. Container runtime ("bundle Docker somehow")
Docker Desktop can't be redistributed (license + needs admin/VM), so:
- **Detect first**: if `docker info` (or `podman info`) works, use it.
- **Otherwise, a managed runtime via Podman** (Apache-2.0, redistributable, Docker-compatible CLI):
  - **macOS / Windows**: app downloads the official Podman installer/binaries on demand (not inside the app bundle, which would add hundreds of MB), then runs `podman machine init --cpus N --memory M` + `podman machine start`. Windows needs WSL2; the wizard detects missing WSL and shows the `wsl --install` step (requires admin + reboot, can't be done silently).
  - **Linux**: no VM needed, but installing system packages needs root, so guide the user to install `docker` or `podman` from their distro (with copy-paste commands per distro) and re-check.
  - **Shim**: wp-bench calls the literal `docker` binary, so when using Podman the app creates `appData/shim/docker` (`exec podman "$@"`; `.cmd` on Windows) and prepends that dir to the child process PATH. No wp-bench changes needed.
- **Spike first (blocking risk)**: confirm the exact `docker run` flags in `environment.py` (~L274: `--init`, read-only rootfs, tmpfs, `--network none`, cap drop, memory/swap, pids limit, labels) and the image build work under rootful Podman machine on mac/win and rootless Podman on Linux. If any flag breaks, fall back to upstreaming a small `grader.container_cli` option to wp-bench, or require Docker.
- Machine sizing: default VM resources derived from `execution_concurrency × container limits` + headroom; concurrency slider in run settings warns when over capacity.

### 3. Connect your AI
- Provider registry: OpenAI, Anthropic, Google Gemini, OpenRouter, Ollama (local, base URL), OpenAI-compatible (base URL + key + model name; maps to `openai/<model>` + `OPENAI_API_BASE`). Each defines env var names and LiteLLM prefix.
- Keys stored with `safeStorage` (never written to YAML/.env; injected only into the child process env).
- "Test connection": runs a tiny LiteLLM completion through the managed venv (`python -c` helper script shipped with the app) so routing matches exactly what wp-bench will do.
- Model picker: fetch provider model lists (OpenAI/Anthropic/Gemini/OpenRouter `/models`, Ollama `/api/tags`) with free-text fallback.

### 4. Run a benchmark
- Form: models (multi-select), suite (`wp-core-v1` / `wp-cli-v1`), limit + seed (or "Full suite — eligible for submission"), categories, concurrency, optional skill path (A/B), temperature.
- `bench/config.ts` writes `appData/runs/<runId>/wp-bench.yaml`; output paths point into that run dir.
- Runner spawns `<venv>/bin/wp-bench run --config …` with cwd = wp-bench checkout, env = provider keys + shim PATH (+ `NO_COLOR`).
- **Progress**: tail `results_*.jsonl.partial` (one record per graded test; model field identifies model) for counts, pass/fail, per-test cost/latency; total = selected tests × models (get count via a `--dry-run` pre-pass). Raw stdout/stderr shown in a log panel. (Optional upstream improvement later: a `--progress json` flag.)
- **Cancel**: send SIGINT so wp-bench cleans up containers; on Windows use a small Python launcher wrapper that converts a stdin "stop" message into KeyboardInterrupt. After any crash, offer "Clean up leftover containers" (`docker ps -a --filter label=org.wordpress.wp-bench.run` → `rm -f -v`).
- Partial runs kept but clearly marked incomplete and never submittable.

### 5. Results
- Local runs list; detail view with per-model score cards, category breakdown, per-test table (expand to see generated code + grader feedback), comparison across runs. "Open/export JSON".
- Eligibility check for upload: complete `.json`, `runtime_isolation == reset_per_test`, `runtime_isolation_boundary == container_per_test`, full suite (no limit/test_ids/categories), no `continue_on_error` errors.

### 6. Results server (TBD) — define the contract now, implement against a mock
`ResultsServer` interface in `src/main/server/client.ts`, base URL in Settings:
- `GET  /v1/results?suite=&sort=&page=` → leaderboard rows (model, provider, scores, suite, schema/scoring version, runtime image id, submitted_at, submitter).
- `GET  /v1/results/{id}` → full submission JSON.
- `POST /v1/results` → upload `{ results: <wp-bench json>, app_version, wp_bench_version, host_profile{cpu, mem, os} }`, returns id/url. Auth TBD (likely a token; designed to accept a bearer header).
- Upload preview dialog shows exactly what's sent (results include generated code but no keys — verify `config` blocks contain no secrets).
- Ship a `mock-server/` (tiny Node/Express or JSON-file server) for development and tests until the real server exists. Leaderboard page caches last fetch for offline viewing.

## Packaging & distribution
- electron-builder: DMG (universal or arm64+x64, notarized), NSIS (Windows x64/arm64), AppImage + deb. uv bundled per target in `extraResources`.
- Auto-update via electron-updater (GitHub Releases) later.

## Build order
1. Spike: Podman + docker shim running wp-bench `--limit 2` on mac (and Windows/Linux) — de-risks section 2.
2. Electron scaffold (electron-vite + React + TS), typed IPC.
3. Setup wizard: uv → wp-bench download → venv → runtime detect → image build.
4. Providers + keychain + test connection.
5. Run config + runner + progress tailing + cancel/cleanup.
6. Local results views.
7. Server client + mock server + upload/leaderboard.
8. Managed Podman install flows per OS.
9. Packaging/signing CI (GitHub Actions matrix).

## Verification
- Unit tests (Vitest): YAML generation matches `HarnessConfig` (validate by running `wp-bench run --dry-run --config <generated>`), provider env mapping, partial-JSONL parser, eligibility checks, server client against mock server.
- Fixture: `test/fixtures/results-sample.json`, a cut-down copy of a real full-suite `wp-core-v1` run (3 models, 6 tests each, see `test/fixtures/README.md`), to test the results views/types.
- E2E (Playwright for Electron): setup wizard on a clean profile, add a key, run `--limit 2` against a cheap model, see progress hit 100%, results JSON produced, upload to mock server, leaderboard shows it.
- Manual matrix per OS: (a) existing Docker, (b) no Docker → managed Podman, (c) cancel mid-run → no labeled containers remain.

## Tracking
Work is broken into issues in `.github/issues/` (see `.github/issues/README.md`), synced to GitHub with `scripts/sync-issues.mjs`.
