# 4stack

Florian's shared engineering standards for all 4com projects and coding agents (Claude Code, Codex, Antigravity).

- `standards/` — the one prose source for rules that can't be linted.
- `eslint/` — shared ESLint flat-config preset (and `tsconfig` base) every repo extends.
- `review/` — checklist for code-review agents.

Rule of thumb: anything that can be checked becomes a lint rule or CI check, not prose.

## Use in a project

Add it as a git dependency, pinned to a tag:

```json
"devDependencies": {
  "4stack": "github:fnebenfuehr/4stack#v0.1.0",
  "eslint": "^10.0.0",
  "typescript": "^6.0.0"
}
```

The repo is private: every place that installs (CI, the hosting build) needs read access to it.

### ESLint

`eslint.config.mjs`:

```js
import preset from "4stack/eslint";

export default [
  { ignores: ["**/generated/**"] },
  ...preset,
  // project-only parts: framework plugins, import boundaries, per-file exceptions
];
```

What the preset sets:

- `@eslint/js` recommended, `typescript-eslint` strict, `eslint-plugin-unicorn` recommended (they come with this package).
- Type-aware on TypeScript files: `no-floating-promises`, `no-misused-promises`. Every linted `.ts`/`.tsx` file must be covered by a `tsconfig.json`.
- `max-lines`: 300 per file, blank lines and comments not counted, tests exempt.
- `local/no-comments`: no comments except a one-line `// why: ...`, `TODO:`/`FIXME:` and tool directives.
- File names in kebab-case, early returns (`unicorn/prefer-early-return`).
- Off on purpose: a boolean name prefix and `await` over `.then` are review points, not lint.

A file that is over 300 lines when a project adopts the preset gets pinned in the project, so it can shrink but not grow:

```js
{ files: ["src/big-file.ts"], rules: { "max-lines": ["error", { max: 412, skipBlankLines: true, skipComments: true }] } }
```

### TypeScript

`tsconfig.json`:

```json
{
  "extends": "4stack/tsconfig/base.json",
  "compilerOptions": { "lib": ["es2022", "dom", "dom.iterable"] },
  "include": ["src"]
}
```

The base follows Matt Pocock's TSConfig cheat sheet for code a bundler builds: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `module: "preserve"`, `noEmit`, no DOM. `exactOptionalPropertyTypes` is left out.

`noUncheckedIndexedAccess` is the costly one in an existing code base. A project may set it to `false` when it adopts the base and turn it on with a clean-up PR per area.

## Develop

```bash
bun install
bun run lint   # the preset on this repo
bun run test   # the comment rule's cases and the preset on a fixture
```
