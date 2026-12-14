# Issue definitions

Each `NNN-slug.md` file here defines one GitHub issue for building the WP-Bench desktop app (see [`PLAN.md`](../../PLAN.md)).

## Format

```markdown
---
id: WPBA-001                 # stable key, never change it once synced
title: "Short issue title"
labels: [spike, container-runtime]
milestone: "M1 Foundations"
depends_on: [WPBA-002]       # other ids; rendered as "#123" links
---
## Summary
…
## Tasks
- [ ] …
## Acceptance criteria
…
```

Frontmatter supports plain `key: value`, quoted strings and inline `[a, b]` lists only.

## Syncing to GitHub

Requires the [GitHub CLI](https://cli.github.com/) (`gh auth login`).

```bash
node scripts/sync-issues.mjs --repo owner/name --dry-run   # show what would change
node scripts/sync-issues.mjs --repo owner/name             # apply
```

The script is idempotent:

- Each issue body ends with a hidden marker `<!-- wpba-id: WPBA-001 -->`, which links it to its file.
- Missing labels, milestones and issues are created.
- Existing issues are edited only when their title, body or milestone differs, or a label is missing.
- Running it again with no file changes does nothing.
- It never closes or deletes issues, and never removes labels added on GitHub.

To change an issue, edit its file and re-run. To add one, create a new file with a new id. Don't edit synced issue bodies on GitHub: the next sync overwrites them. Comments are fine.

## Milestones

| Milestone | Issues |
|---|---|
| M1 Foundations | 001–003 |
| M2 Setup | 004–011 |
| M3 Providers | 012–013 |
| M4 Running | 014–017 |
| M5 Results | 018–019 |
| M6 Server | 020–022 |
| M7 Release | 023–024 |

Start with **WPBA-001** (Podman spike): the container runtime approach depends on its outcome.
