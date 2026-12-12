# 4stack

Florian's shared engineering standards for all 4com projects and coding agents (Claude Code, Codex, Antigravity).

- `standards/` — the one prose source for rules that can't be linted.
- `eslint/` — shared ESLint flat-config preset (and `tsconfig` base) every repo extends.
- `review/` — checklist for code-review agents.

Rule of thumb: anything that can be checked becomes a lint rule or CI check, not prose.

## Use in a project

Add it as a git dependency, pinned to a commit or a tag:

```json
"devDependencies": {
  "4stack": "git+ssh://git@github.com/fnebenfuehr/4stack.git#<commit or tag>",
  "eslint": "^10.4.0",
  "typescript": "^6.0.0"
}
```

Needs Node 22.13+ or 24+, ESLint 10.4+ and TypeScript 5.4 to 6.0.

While the repo is private:

- The `git+ssh` form installs on a machine whose SSH key can read the repo. The `github:fnebenfuehr/4stack#…` shorthand does not: it fetches a tarball without credentials and gets a 404.
- CI and the hosting build (GitHub Actions, Vercel) have no such key, so a project that depends on 4stack cannot install there until each has a read credential for this repo. The options: a read-only deploy key that the job loads before `bun install`, or a read-only access token with git told to use it for this repo's URL. The credential lives in the CI's and the host's secret store, never in the project. Making the repo public removes the need. None of these is set up or tested yet.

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

The preset ignores only `dist/`, `build/` and `coverage/` at the project root. Anything else that should not be linted (generated code, output folders inside packages) is the project's to ignore.

What the preset sets:

- `@eslint/js` recommended, `typescript-eslint` strict, `eslint-plugin-unicorn` recommended (they come with this package).
- Type-aware on TypeScript files: `no-floating-promises`, `no-misused-promises`. With type information on, unicorn rules that use it report more too, for example `unicorn/no-useless-coercion` on `String(value)` where the value is already a string. That is adopted, not suppressed.
- `max-lines`: 300 per file, blank lines and comments not counted, tests exempt.
- `local/no-comments`: no comments except a one-line `// why: ...` (lowercase), `TODO:`/`FIXME:` and tool directives.
- File names in kebab-case, early returns (`unicorn/prefer-early-return`).
- Off on purpose: a boolean name prefix and `await` over `.then` are review points, not lint.

#### Absolute imports only

Not part of the default array, because it only makes sense where an import alias exists. A project applies it to the folders that have one:

```js
import preset, { absoluteImportsOnly } from "4stack/eslint";

export default [...preset, { files: ["src/**/*.{js,ts,tsx}"], ...absoluteImportsOnly }];
```

It reports every `./` and `../` path in imports and re-exports. There are no exceptions inside the folders it is applied to: tests, CSS and asset imports and same-folder `index` re-exports go through the alias too. Config files stay out by living outside those folders.

- It does not see dynamic `import()`.
- It is ESLint's `no-restricted-imports`. A project that sets that rule itself for the same files replaces this one, so it has to repeat the pattern there.

#### Short names a project allows

The preset allows a list of common short names (`props`, `ctx`, `args`, `ref`, …) that unicorn would otherwise want spelled out. Rule options replace, they do not merge, so a project that allows one more spreads the preset's list:

```js
import preset, { nameAllowList } from "4stack/eslint";

export default [
  ...preset,
  {
    rules: {
      "unicorn/name-replacements": ["error", { allowList: { ...nameAllowList, Doc: true } }],
    },
  },
];
```

Type-aware linting needs every linted `.ts`/`.tsx` file to be covered by a `tsconfig.json`; a file outside one fails with a parser error. Add it to a tsconfig, or lint it without type information:

```js
{
  files: ["tools/**/*.ts"],
  languageOptions: { parserOptions: { projectService: false } },
  rules: {
    "@typescript-eslint/no-floating-promises": "off",
    "@typescript-eslint/no-misused-promises": "off",
  },
}
```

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
