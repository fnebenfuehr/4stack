# Coding standards inventory

Practice baseline: local main at `6bb44548`, from the flat ESLint config and
package tsconfigs. Enabled means configured, subject to file scopes and ignores.
Candidate rules enforce the stated mechanical subset only. Review covers the
remaining judgment. Examples in the original illustrate the corresponding rows.

| Standard | Check | Practice |
| --- | --- | --- |
| Clarity over cleverness, domain intent and conflict rationale | Review | — |
| Verb–noun function names, avoid generic names | Custom for a short banned-name list. Review intent and verb–noun fit. | Unicorn name replacements covers selected names only |
| Boolean prefixes | Existing `unicorn/consistent-boolean-name` for names it recognizes. Custom if all four prefixes must apply to every named boolean. | Explicitly off |
| Plural collections, keyed-map suffixes | Custom for narrow typed declarations. Review domain and naming exceptions. | No |
| One main export, filename matches it | Custom for export/name pairing. Existing `unicorn/filename-case` covers casing only. Review what counts as main. | Kebab-case on, routes and Convex exempt |
| Avoid abbreviations | Existing `unicorn/name-replacements` for known names. Review domain literacy. | On with an allowlist |
| Single responsibility | Review | — |
| Functions at most 60–80 lines | Existing `max-lines-per-function`. Choose an exact limit. | No |
| At most three parameters | Existing `max-params`. Review options shape and defaults. | No |
| Avoid boolean parameters | Custom for declared boolean parameters. Review alternatives. | No |
| Early returns and shallow nesting | Existing `unicorn/prefer-early-return` and `max-depth`. Review guard placement. | Early return explicitly off, depth limit absent |
| Pure by default, I/O at boundaries | Review. Existing `boundaries/dependencies` can protect declared import boundaries. | On for web layers, no purity enforcement |
| Only non-obvious why comments, omit when in doubt | Custom to enforce the `why:` marker and recognized directives. Review whether the explanation is necessary and accurate. | Comment rule in development |
| Issue/PR refs only in TODO/FIXME exceptions | Custom comment scan, shared with the marker check | No |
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
| Prefer async/await to then chains | Existing `unicorn/prefer-await` | Explicitly off |
| Parallelize independent tasks, limit concurrency, propagate cancellation | Review | — |
| Immutable updates, contained local mutation, explicit state flow | Review. Typed readonly parameters cover some accidental mutation. | No general enforcement |
| Enumerable styling uses data attributes and Tailwind variants | Custom for obvious inline conditional class strings. Review the correct selector and dynamic style exceptions. | No. Unicorn nested ternary explicitly off |
| Define variants with cva, avoid class-string resolver functions | Custom for recognizable class helpers and ternary chains. Review when cva is warranted and one-off exceptions. | No |
| Hoist logic from JSX props, keep direct handlers and single-call arrows | Custom JSX expression check with explicit exceptions | No |
| Behavior-focused tests, representative fixtures, edge cases before refactors | Review | — |
| Measure before optimizing, prefer clarity | Review | — |
| strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, noFallthroughCasesInSwitch, useUnknownInCatchVariables | Existing compiler switches. Validate resolved tsconfigs in CI. | Core has all five. App omits indexed-access and exact-optional strictness, Convex also omits switch fallthrough. CLI deliberately omits indexed-access and exact-optional strictness because it compiles shared source. Unknown catch variables follows strict |
| Auto-format and pass hooks | Existing Prettier, lint and typecheck commands. Hook/CI policy belongs in repo configuration. | Prettier and checks configured |
| File length, an addition in the proposal | Existing `max-lines`, set 300 | Absent from inspected config, pending Practice PR |

## Adoption conflicts

- Filename matching needs a kebab-case mapping and framework exceptions. The original shows camelCase.
- Type-only imports must compose with Practice's duplicate-import rule. Use inline type specifiers for mixed imports.
- The boolean name, early-return and async/await rules are explicitly disabled today.
- Importing a shared strict TS baseline without overrides would change current app, Convex and CLI settings.
