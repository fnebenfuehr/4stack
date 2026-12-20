# 4stack

Shared engineering standards, an ESLint flat-config preset, and a TypeScript base config.

- `standards/` — the one prose source for rules that can't be linted.
- `eslint/` — shared ESLint flat-config preset (and `tsconfig` base) every repo extends.
- `review/` — checklist for code-review agents.

Rule of thumb: anything that can be checked becomes a lint rule or CI check, not prose.

## Use in a project

Install the package and its peers from npm.

```bash
npm install --save-dev 4stack eslint@^10.4.0 typescript@^6.0.0
```

Needs Node 22.13+ or 24+, ESLint 10.4+ and TypeScript 5.4 to 6.0.

Dependabot can open dependency bumps for projects with npm updates configured.
A newly enabled lint rule is a breaking change. For a major upgrade, bump
`4stack`, run lint, and fix violations or baseline existing ones with
`npx eslint . --suppress-rule <rule>` from the project root. Commit
`eslint-suppressions.json` with the dependency bump and lockfile, then rerun lint.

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
- Type-aware on TypeScript files: `no-floating-promises`, `no-misused-promises`. An async function may be passed as a JSX event handler (`checksVoidReturn.attributes` is off), and test files are exempt from both rules. With type information on, unicorn rules that use it report more too, for example `unicorn/no-useless-coercion` on `String(value)` where the value is already a string. That is adopted, not suppressed.
- `max-lines`: 300 per file, blank lines and comments not counted, tests exempt.
- `complexity`: at most 15 paths through a function, on TypeScript files, tests exempt. Every `if`, loop, `case`, `catch`, ternary, `&&`, `||`, `??`, `?.` and default value counts as one, so markup with a few `&&` and `??` stays well below. ESLint's message only gives the number. What to do: pin the behaviour with a test, then reshape (a lookup table, a named helper per decision). Where the shape is deliberate, disable the line and give the reason.
- `local/no-comments`: no comments except a one-line `// why: ...` (lowercase), `TODO:`/`FIXME:` and tool directives.
- `@eslint-community/eslint-comments/require-description`: an `eslint-disable`, `eslint-disable-line` or `eslint-disable-next-line` comment gives its reason after ` -- `, for example `// eslint-disable-next-line no-console -- the CLI prints its result`. There is no expiry date. The plugin comes with this package.
- `no-nested-ternary`: a ternary inside a ternary is an error (core rule: unicorn's allows one parenthesized level, which Prettier undoes). What to do: a named helper, early returns or a lookup table.
- File names in kebab-case, early returns (`unicorn/prefer-early-return`).
- Off on purpose: a boolean name prefix and `await` over `.then` are review points, not lint.

#### Feature boundaries and React structure

Register the app's existing React plugin before applying these configs. Pass the
existing boundaries plugin to reuse it with the app's TypeScript import resolver.

```js
import { fixupPluginRules } from "@eslint/compat";
import boundaries from "eslint-plugin-boundaries";
import react from "eslint-plugin-react";
import preset, { featureBoundaries, reactStructure } from "4stack/eslint";

export default [
  ...preset,
  { files: ["src/**/*.{jsx,tsx}"], plugins: { react: fixupPluginRules(react) } },
  featureBoundaries(boundaries),
  ...reactStructure(),
];
```

- `featureBoundaries` takes `sourceRoot` (default `src`), `app`, `feature`,
  `shared`, and `tsconfig` overrides. Routes compose features and shared code.
  Shared code stays independent of features. Each feature can import its own
  sub-features. A sub-feature can use its own files, its parent and shared code.
  Other features, sibling sub-features and routes cannot import it directly.
  Use a feature glob ending in `/*/**` to classify sub-features under a custom
  feature path. Files outside the declared globs are unclassified.
- `structure/allowed-folders` uses `components`, `hooks` and `lib` at the
  shared, feature and sub-feature levels. Put other code in `lib` so it has one
  home. Keep files, including colocated tests, directly in those folders. The
  sole built-in nested exception is shared `components/ui` for shadcn; `uiFolder` (a path under `sourceRoot`, default `components/ui`) renames it. That folder is also exempt from `react/no-multi-comp` and from the hook checks below.
  Routes keep the framework's layout. Use
  `features/<feature>/features/<subfeature>/` only when a feature has grown
  enough to need a subdivision. Sub-features cannot nest.
- Source-root files are allowed. Use `additionalFolders` for explicit
  additional code folders or `additionalRootFolders` for app-specific
  top-level folders.
- `structure/hook-location` places `use-*.ts` and `use-*.tsx` under a hooks folder, and allows an exported `use[A-Z]*` function (declared, `const`, or listed) only in a file under a hooks folder. Re-exports (`export { useX } from "…"`) are not checked, nor is the `uiFolder`. A context hook lives in `hooks/` and imports the context from `lib/` (or the provider's file), so the provider file exports the context and the provider, never the hook.
- `structure/jsx-arrow-body` requires a named handler for block-bodied arrows in
  JSX attributes. Expression-bodied arrows are allowed.
- `structure/component-name` requires PascalCase for a module-level function (declared, or a `const` arrow or function expression, exported or not) that returns JSX directly: a JSX element, a fragment, or a conditional or `&&` with one. `react/no-multi-comp` and the React plugins skip lowercase names, so a helper like `tileValue()` returning JSX is otherwise neither a component nor reported. Nested functions and callbacks (`render` props, `.map(...)`) are not checked.
- `react/no-multi-comp` allows one component per JSX file (stateless ones count, route files too), with a
  `uiFolder` exemption. Add vendor or generated globs with
  `componentIgnores`. Other rules still apply in those paths.
- Set `sourceRoot` for both configs when the app is inside a monorepo. Use the
  listed rule IDs with ESLint bulk suppressions on adoption.

#### Effects

`reactEffects()` turns on React's "You Might Not Need an Effect" rules for `.ts` and `.tsx` files in `sourceRoot`: `react-hooks/no-deriving-state-in-effects` (the app registers the `react-hooks` plugin, 7.1 or later, like `react` above) and every rule of `eslint-plugin-react-you-might-not-need-an-effect` (a dependency of this package), all as errors. They steer away from `useEffect` for derived state, event handlers, resets on prop change and the like. Baseline existing hits with `eslint --suppress-rule <rule>` on adoption.

```js
import reactHooks from "eslint-plugin-react-hooks";
import preset, { reactEffects } from "4stack/eslint";

export default [...preset, { files: ["src/**/*.{ts,tsx}"], plugins: { "react-hooks": reactHooks } }, reactEffects()];
```

Adopting this is a breaking change for a project (also Practice, which shares the preset): it needs its own baseline.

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

#### Adopting a rule in existing code

A project that already breaks a rule freezes what it has with ESLint's bulk suppressions, so new violations fail and the old ones become the work list:

```bash
eslint . --suppress-rule complexity   # writes eslint-suppressions.json: commit it
eslint . --prune-suppressions         # after a fix: drop the entries that no longer occur
```

- Run ESLint from the repo root. A run started in a subfolder does not see the root's `eslint-suppressions.json`.
- The file holds one count per file and rule. A frozen file fails only when its count goes up, so a function that already breaks the rule can still grow.
- ESLint fails on an entry that no longer occurs until it is pruned, so the list can only shrink.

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

Use Conventional Commit titles for squash merges. A new enabled lint rule uses
`feat!:` (or a `BREAKING CHANGE:` footer in the squash commit) so it triggers a
major release. Docs and chores alone do not trigger a release.


```bash
bun install
bun run lint   # the preset on this repo
bun run test   # the comment rule's cases and the preset on a fixture
```
