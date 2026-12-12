# Coding standards inventory

Practice baseline: origin/main at `364d8ffd`, from the flat ESLint config and
package tsconfigs. Enabled means configured, subject to file scopes and ignores.
Candidate rules enforce the stated mechanical subset only. Review covers the
remaining judgment. Examples in the original illustrate the corresponding rows.

| Standard | Check | Practice |
| --- | --- | --- |
| Clarity over cleverness, domain intent and conflict rationale | Review | — |
| Verb–noun function names, avoid generic names | Custom for a short banned-name list. Review intent and verb–noun fit. | Unicorn name replacements covers selected names only |
| Boolean names and state modeling | Review. Use `isX` / `hasX` for type guards and prefer discriminated unions over multiple booleans. | Boolean name lint stays off |
| Plural collections, keyed-map suffixes | Custom for narrow typed declarations. Review domain and naming exceptions. | No |
| Kebab-case filenames (e.g. `fetch-user.ts`), named for the main export | Existing `unicorn/filename-case` for casing. Custom for export/name pairing. Review what counts as main. | Kebab-case on, routes and Convex exempt |
| Avoid abbreviations | Existing `unicorn/name-replacements` for known names. Review domain literacy. | On with an allowlist |
| Single responsibility | Review | — |
| Functions at most 60–80 lines | Existing `max-lines-per-function`. Choose an exact limit. | No |
| At most three parameters | Existing `max-params`. Review options shape and defaults. | No |
| Avoid boolean parameters | Custom for declared boolean parameters. Review alternatives. | No |
| Early returns and shallow nesting | Existing `unicorn/prefer-early-return` and `max-depth`. Review guard placement. | Early return approved for adoption; currently off. Depth limit absent |
| Pure by default, I/O at boundaries | Review. Existing `boundaries/dependencies` can protect declared import boundaries. | On for web layers, no purity enforcement |
| Only non-obvious why comments, omit when in doubt | Custom `local/no-comments`. Review whether a one-line `// why: ...` comment is necessary and accurate. | PR #547 |
| Issue/PR refs only in TODO/FIXME exceptions | Custom `local/no-comments` bars issue numbers in why comments and permits standalone TODO/FIXME comments. | PR #547 |
| Strict TypeScript; avoid implicit any | Compiler `strict` and existing `@typescript-eslint/no-explicit-any` for explicit any | Strict on in app, Convex, CLI and core. Explicit-any rule inherited from TS strict preset |
| Precise unions and explicit nullability | Compiler `strictNullChecks` via `strict`. Review model precision and whether null and undefined carry clear meanings. | Compiler coverage only |
| Prefer unions over enums in app code | Existing `no-restricted-syntax` with `TSEnumDeclaration`. Review union versus const-object choices. | No |
| Readonly inputs and stable structures | Existing typed `@typescript-eslint/prefer-readonly-parameter-types`. Review stable data outside parameters and necessary mutability. | No |
| Type-only imports and explicit public type re-exports | Existing `@typescript-eslint/consistent-type-imports` and `@typescript-eslint/consistent-type-exports`. Review the intended public entry point. | Neither enabled. `no-duplicate-imports` requires one import per module, so select inline type specifiers for mixed imports |
| No silent catches | Existing `no-empty` catches empty uncommented catches. Review catches that suppress errors with a comment, logging or a fallback. | On via ESLint recommended |
| Contextual throws, Result unions for recoverable flows, normalize I/O errors | Review | — |
| Focused modules, small public surface, index entry points, hide internals | Review. Existing restricted imports or boundaries can enforce paths once a project declares them. | Web layer boundaries and Convex-to-web restriction on |
| Named exports; avoid default exports in libraries | Existing `no-restricted-syntax` with `ExportDefaultDeclaration`, scoped to libraries | No blanket restriction |
| Prefer array methods for simple transforms, reduce only for accumulation, Map in hot paths | Review. Unicorn's blanket `no-array-reduce` cannot distinguish legitimate accumulation. | Blanket rule explicitly off |
| Guard invalid inputs, avoid negative conditionals | Review input guards. Existing `no-negated-condition` covers negated two-branch shapes. | No targeted check |
| Small duplication is fine, abstract on third repetition | Review | — |
| Only trivial inline numbers, including an explicit percentage exception | Existing `@typescript-eslint/no-magic-numbers`, configure allowed literals and practical syntactic exceptions. Review grouping, locality and public visibility. | No |
| Prefer async/await to then chains | Review | `unicorn/prefer-await` stays off |
| Handle promises and use async callbacks in compatible positions | Existing type-aware `@typescript-eslint/no-floating-promises` and `@typescript-eslint/no-misused-promises` | Approved for adoption; current TS lint preset is not type-aware |
| Parallelize independent tasks, limit concurrency, propagate cancellation | Review | — |
| Immutable updates, contained local mutation, explicit state flow | Review. Typed readonly parameters cover some accidental mutation. | No general enforcement |
| Enumerable styling uses data attributes and Tailwind variants | Custom for obvious inline conditional class strings. Review the correct selector and dynamic style exceptions. | No. Unicorn nested ternary explicitly off |
| Define variants with cva, avoid class-string resolver functions | Custom for recognizable class helpers and ternary chains. Review when cva is warranted and one-off exceptions. | No |
| Hoist logic from JSX props, keep direct handlers and single-call arrows | Custom JSX expression check with explicit exceptions | No |
| Behavior-focused tests, representative fixtures, edge cases before refactors | Review | — |
| Measure before optimizing, prefer clarity | Review | — |
| TypeScript baseline | Compiler checks. Adopt Pocock’s base and `noImplicitOverride` now. Roll out `noUncheckedIndexedAccess` via cleanup PRs, Convex first. Drop `exactOptionalPropertyTypes` everywhere. | `strict` on in all four configs. Core already has indexed-access checking and is the only config with exact optional property types. Override checking is absent in all four |
| Auto-format and pass hooks | Existing Prettier, lint and typecheck commands. Hook/CI policy belongs in repo configuration. | Prettier and checks configured |
| File length | Existing `max-lines`, 300 lines excluding blanks and comments | Merged in Practice PR #546, with test/spec exemptions and four capped files |

## Decisions (2026-12-12)

- Use kebab-case filenames, with framework-specific exceptions in repo config.
- Review boolean names and async/await style. Lint early returns and enable the two type-aware promise rules.
- Adopt the Pocock base now: `esModuleInterop`, `skipLibCheck`, ES2022 target, `allowJs`, `resolveJsonModule`, forced module detection, `isolatedModules`, `verbatimModuleSyntax`, `strict` and `noImplicitOverride`. Configure emit, module and libraries per runtime. Roll out `noUncheckedIndexedAccess` separately, Convex first. Drop `exactOptionalPropertyTypes`, including in core.
- Use inline type specifiers in mixed imports to preserve Practice’s one-import-per-module rule.
