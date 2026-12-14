#!/usr/bin/env node
// Idempotently sync .github/issues/*.md to GitHub issues using the gh CLI.
//
// Usage: node scripts/sync-issues.mjs --repo owner/name [--dry-run]
//
// Each issue file has YAML frontmatter with a stable `id`. The issue body gets a
// hidden marker (<!-- wpba-id: WPBA-001 -->) that ties the GitHub issue to its
// file. Re-running only creates missing issues and edits ones whose title, body,
// milestone or labels changed. Issues are never closed or deleted, and labels
// added by hand on GitHub are left alone.

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ISSUES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '.github', 'issues');

function parseArgs(argv) {
  const args = { repo: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--repo') args.repo = argv[++i];
    else if (argv[i] === '--dry-run') args.dryRun = true;
    else if (argv[i] === '-h' || argv[i] === '--help') {
      console.log('Usage: node scripts/sync-issues.mjs --repo owner/name [--dry-run]');
      process.exit(0);
    } else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  if (!args.repo) throw new Error('--repo owner/name is required');
  return args;
}

// Minimal frontmatter parser: `key: value`, `key: "quoted"`, `key: [a, b]`.
function parseScalar(raw) {
  const v = raw.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    return v.slice(1, -1).split(',').map((s) => parseScalar(s)).filter((s) => s !== '');
  }
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1).replace(/\\"/g, '"');
  }
  return v;
}

function parseIssueFile(file) {
  const text = readFileSync(join(ISSUES_DIR, file), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx === -1) throw new Error(`${file}: bad frontmatter line: ${line}`);
    meta[line.slice(0, idx).trim()] = parseScalar(line.slice(idx + 1));
  }
  for (const key of ['id', 'title']) {
    if (!meta[key]) throw new Error(`${file}: frontmatter needs "${key}"`);
  }
  return {
    file,
    id: meta.id,
    title: meta.title,
    labels: meta.labels ?? [],
    milestone: meta.milestone || null,
    dependsOn: meta.depends_on ?? [],
    body: m[2].trim(),
  };
}

function gh(args, { json = false } = {}) {
  const out = execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return json ? JSON.parse(out || 'null') : out;
}

const marker = (id) => `<!-- wpba-id: ${id} -->`;
const normalize = (s) => (s ?? '').replace(/\r\n/g, '\n').trim();

function renderBody(issue, numbers) {
  let body = issue.body;
  if (issue.dependsOn.length) {
    const deps = issue.dependsOn.map((d) => (numbers.has(d) ? `- #${numbers.get(d)} (${d})` : `- ${d}`));
    body += `\n\n## Depends on\n${deps.join('\n')}`;
  }
  return `${body}\n\n${marker(issue.id)}`;
}

function main() {
  const { repo, dryRun } = parseArgs(process.argv.slice(2));
  const files = readdirSync(ISSUES_DIR).filter((f) => /^\d+.*\.md$/.test(f)).sort();
  const issues = files.map(parseIssueFile);

  const ids = new Set();
  for (const i of issues) {
    if (ids.has(i.id)) throw new Error(`Duplicate id ${i.id}`);
    ids.add(i.id);
  }
  for (const i of issues) {
    for (const d of i.dependsOn) if (!ids.has(d)) throw new Error(`${i.file}: unknown dependency ${d}`);
  }

  // Labels and milestones must exist before issues reference them.
  const existingLabels = new Set(gh(['label', 'list', '--repo', repo, '--limit', '1000', '--json', 'name'], { json: true }).map((l) => l.name));
  for (const label of new Set(issues.flatMap((i) => i.labels))) {
    if (existingLabels.has(label)) continue;
    console.log(`label    create  ${label}`);
    if (!dryRun) gh(['label', 'create', label, '--repo', repo]);
  }

  const existingMilestones = new Set(
    gh(['api', '--paginate', `repos/${repo}/milestones?state=all&per_page=100`], { json: true }).map((m) => m.title),
  );
  for (const ms of new Set(issues.map((i) => i.milestone).filter(Boolean))) {
    if (existingMilestones.has(ms)) continue;
    console.log(`milestone create ${ms}`);
    if (!dryRun) gh(['api', '-X', 'POST', `repos/${repo}/milestones`, '-f', `title=${ms}`]);
  }

  // One listing of all issues; match by the hidden marker (search indexing lags, listing doesn't).
  const remote = gh(
    ['issue', 'list', '--repo', repo, '--state', 'all', '--limit', '5000', '--json', 'number,title,body,labels,milestone'],
    { json: true },
  );
  const byId = new Map();
  for (const r of remote) {
    const m = (r.body ?? '').match(/<!-- wpba-id: ([A-Z0-9-]+) -->/);
    if (m) byId.set(m[1], r);
  }

  const numbers = new Map([...byId].map(([id, r]) => [id, r.number]));
  let fake = 100000;
  let created = 0;
  let edited = 0;

  // Two sweeps: the second fills in "Depends on" links for issues created later in the first.
  for (let sweep = 0; sweep < 2; sweep++) {
    for (const issue of issues) {
      const body = renderBody(issue, numbers);
      const current = byId.get(issue.id);

      if (!current) {
        console.log(`issue    create  ${issue.id} ${issue.title}`);
        const args = ['issue', 'create', '--repo', repo, '--title', issue.title, '--body', body];
        for (const l of issue.labels) args.push('--label', l);
        if (issue.milestone) args.push('--milestone', issue.milestone);
        let number = fake++;
        if (!dryRun) {
          const url = gh(args).trim();
          number = Number(url.split('/').pop());
        }
        numbers.set(issue.id, number);
        byId.set(issue.id, { number, title: issue.title, body, labels: issue.labels.map((name) => ({ name })), milestone: issue.milestone ? { title: issue.milestone } : null });
        created++;
        continue;
      }

      const changes = [];
      const args = ['issue', 'edit', String(current.number), '--repo', repo];
      if (current.title !== issue.title) {
        changes.push('title');
        args.push('--title', issue.title);
      }
      if (normalize(current.body) !== normalize(body)) {
        changes.push('body');
        args.push('--body', body);
      }
      const currentLabels = new Set((current.labels ?? []).map((l) => l.name));
      const missingLabels = issue.labels.filter((l) => !currentLabels.has(l));
      if (missingLabels.length) {
        changes.push('labels');
        for (const l of missingLabels) args.push('--add-label', l);
      }
      if (issue.milestone && current.milestone?.title !== issue.milestone) {
        changes.push('milestone');
        args.push('--milestone', issue.milestone);
      }
      if (!changes.length) continue;

      console.log(`issue    edit    ${issue.id} #${current.number} (${changes.join(', ')})`);
      if (!dryRun) gh(args);
      byId.set(issue.id, {
        ...current,
        title: issue.title,
        body,
        labels: [...currentLabels, ...missingLabels].map((name) => ({ name })),
        milestone: issue.milestone ? { title: issue.milestone } : current.milestone,
      });
      edited++;
    }
  }

  console.log(`\n${dryRun ? '[dry run] ' : ''}${created} created, ${edited} edited, ${issues.length} total.`);
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
