# 4stack

Florian's shared engineering standards for all 4com projects and coding agents (Claude Code, Codex, Antigravity).

- `standards/` — the one prose source for rules that can't be linted.
- `eslint/` — shared ESLint flat-config preset (and `tsconfig` base) every repo extends.
- `review/` — checklist for code-review agents.

Rule of thumb: anything that can be checked becomes a lint rule or CI check, not prose.
