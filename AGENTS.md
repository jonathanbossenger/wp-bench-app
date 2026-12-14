# Agent guide: WP-Bench desktop app

A cross-platform (macOS, Windows, Linux) Electron app that sets up and runs [wp-bench](https://github.com/WordPress/wp-bench), the WordPress AI coding benchmark, then uploads results and shows a public leaderboard.

## Read first

1. **`PLAN.md`**: architecture, folder layout, and the decisions already made (Electron + React/TypeScript, bundled uv, Podman as a managed fallback for Docker). Don't re-open those decisions in a PR. If one looks wrong, say so in the issue.
2. **The GitHub issue you're working on.** Its "Depends on" list must be done first.

## Reference: wp-bench

The app drives wp-bench; it doesn't vendor it. When an issue points at a wp-bench file (for example `python/wp_bench/environment.py`), read it from a checkout of the commit the plan was written against:

```bash
git clone https://github.com/WordPress/wp-bench /tmp/wp-bench
git -C /tmp/wp-bench checkout 24ce243
```

Don't commit that checkout into this repo.

## Issues

- Issues are generated from `.github/issues/NNN-slug.md` by `scripts/sync-issues.mjs`. The markdown files are the source of truth.
- **Never edit an issue's title or body on GitHub**: the next sync overwrites it. To change scope, edit the issue's markdown file in your PR. Comments on GitHub are fine.
- Each issue body ends with `<!-- wpba-id: WPBA-NNN -->`. Keep it.
- Milestones run M1 → M7. Start with M1. WPBA-001 (Podman spike) decides the container-runtime approach.

## Branches and PRs

- Default branch: **`trunk`**. Branch from it and open PRs against it.
- Branch name: `wpba-NNN-short-slug` (for example `wpba-002-scaffold-electron`).
- One issue per PR. Put `Closes #<issue number>` in the PR description.
- Tick the issue's task checkboxes you completed in the PR description. Say plainly which acceptance criteria you couldn't verify, and why.

## Commands

The app isn't scaffolded yet: WPBA-002 creates it. **Whoever does WPBA-002 must replace this section** with the real install, dev, lint, typecheck and test commands.

## Tests and fixtures

- Unit tests: Vitest. End-to-end: Playwright for Electron (WPBA-024).
- `test/fixtures/results-sample.json` is a real, cut-down wp-bench results file. Read `test/fixtures/README.md` before relying on its scores.
- Unit tests must not need network access, API keys, Docker or Podman. Mock the child process, filesystem and HTTP edges.

## What can't be verified in a cloud sandbox

Some work needs real desktop OSes, a container runtime or provider keys. When an issue's acceptance criteria need that, write and push the code and tests you can. In the PR, list the manual checks still needed (OS, steps, expected result) rather than claiming they pass. This applies especially to:

- WPBA-001 (Podman spike on macOS, Windows, Linux)
- WPBA-008 (managed Podman install)
- WPBA-009 (Linux runtime guidance, per distro)
- WPBA-010 (grader image build)
- WPBA-023 (signing and notarisation)
- WPBA-024 (end-to-end tests against a real model)

## Security

- Never commit API keys, `.env` files or tokens. Provider keys live in the OS keychain via Electron `safeStorage`. They're injected only into the wp-bench child process environment and are never written to YAML, logs or results.
- Anything uploaded to the results server must go through the upload preview (WPBA-021). Never add fields to an upload without showing them there.
