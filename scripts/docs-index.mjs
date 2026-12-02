#!/usr/bin/env node
// Generates docs/INDEX.md from the YAML frontmatter of every docs/**/*.md file.
//   node scripts/docs-index.mjs          → write docs/INDEX.md
//   node scripts/docs-index.mjs --check  → fail if frontmatter is invalid or INDEX.md is out of date
// No dependencies on purpose: frontmatter here is flat `key: value` YAML.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const ROOT = process.cwd()
const DOCS = join(ROOT, 'docs')
const INDEX = join(DOCS, 'INDEX.md')
const REQUIRED = ['summary', 'type', 'scope', 'has_rules', 'read_when', 'keywords']
const TYPES = ['rules', 'checklist', 'plan', 'reference', 'runbook', 'status']
const SCOPE = /^(repo-wide|apps\/mobile|apps\/api|supabase|infra|packages\/[a-z0-9-]+)$/

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []
  })

function parse(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const m = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!m) return { error: 'missing frontmatter' }
  const fm = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i < 1) continue
    let v = line.slice(i + 1).trim()
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1)
    fm[line.slice(0, i).trim()] = v
  }
  const missing = REQUIRED.filter((k) => !fm[k])
  if (missing.length) return { error: `missing fields: ${missing.join(', ')}` }
  if (!TYPES.includes(fm.type)) return { error: `invalid type "${fm.type}"` }
  if (!SCOPE.test(fm.scope)) return { error: `invalid scope "${fm.scope}"` }
  if (!['true', 'false'].includes(fm.has_rules)) return { error: 'has_rules must be true|false' }
  return { fm }
}

const files = walk(DOCS).filter((f) => f !== INDEX).sort()
const docs = []
const errors = []
for (const f of files) {
  const rel = relative(DOCS, f).split(sep).join('/')
  const { fm, error } = parse(f)
  if (error) errors.push(`docs/${rel}: ${error}`)
  else docs.push({ rel, ...fm })
}

const esc = (s) => s.replace(/\|/g, '\\|')
const row = (d) => `| [${d.rel}](${d.rel}) | ${d.scope} | ${esc(d.read_when)} |`
const rules = docs.filter((d) => d.has_rules === 'true')
const other = docs.filter((d) => d.has_rules === 'false')

const out = `# Docs index

> Generated from each document's YAML frontmatter by \`npm run docs:index\`. Do not edit rows by hand.

## How to use it

1. Read \`docs/INDEX.md\` first.
2. Match the task against each row's **Read when**.
3. Read every matching document in full before changing code.
4. Rows under **Rules and contracts** are binding.
5. If nothing matches, proceed without reading unmatched docs end-to-end. For borderline rows, inspect only that document's frontmatter to decide whether the full document is required.

## Rules and contracts

| Document | Scope | Read when |
| --- | --- | --- |
${rules.map(row).join('\n')}

## Reference, status, and runbooks

| Document | Scope | Read when |
| --- | --- | --- |
${other.map(row).join('\n')}

## Maintaining this file

- Every new documentation file must include the required YAML frontmatter (\`summary\`, \`type\`, \`scope\`, \`has_rules\`, \`read_when\`, \`keywords\`).
- Every new documentation file must receive an INDEX.md row in the same change (run \`npm run docs:index\`).
- The frontmatter is the source of truth if the index and a document disagree.
- Changes to \`read_when\`, \`scope\`, \`type\` or \`has_rules\` must be reflected in the index (\`npm run docs:check\` fails otherwise).
- Allowed scopes: \`repo-wide\`, \`apps/mobile\`, \`apps/api\`, \`supabase\`, \`infra\`, \`packages/<name>\`.
`

if (errors.length) {
  console.error('Docs frontmatter errors:\n' + errors.map((e) => '  - ' + e).join('\n'))
  process.exit(1)
}

if (process.argv.includes('--check')) {
  const current = existsSync(INDEX) ? readFileSync(INDEX, 'utf8').replace(/\r\n/g, '\n') : ''
  if (current !== out) {
    console.error('docs/INDEX.md is out of date. Run: npm run docs:index')
    process.exit(1)
  }
  console.log(`docs OK — ${docs.length} documents (${rules.length} rules, ${other.length} reference)`)
} else {
  writeFileSync(INDEX, out)
  console.log(`docs/INDEX.md written — ${docs.length} documents`)
}
