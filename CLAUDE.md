# CLAUDE.md

All agent instructions for this repository live in **AGENTS.md** (single source of truth, shared with other tools).

@AGENTS.md

## Docs routing rule

Applies to every task:

1. Read `docs/INDEX.md` before beginning work.
2. Match the task against each document's **Read when**.
3. Read every matching document in full before making changes.
4. Treat rows under **Rules and contracts** as binding constraints.
5. If nothing matches, proceed without reading unrelated documentation.
6. Never read an unmatched document end-to-end merely for background.
7. For borderline matches, inspect only the document's frontmatter before deciding whether the full document is required.
8. Treat each document's YAML frontmatter as the summary of record.
