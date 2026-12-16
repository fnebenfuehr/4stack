# Coding standards inventory

This inventory records review guidance, compiler settings, and lint rules. A rule
named as a candidate is available but earns no enforcement credit until enabled.
See [Not linted yet](coding-standards.md#not-linted-yet) for pending standards.

| Standard | How it is checked |
| --- | --- |
| Clarity over cleverness, domain intent and conflict rationale | Review |
| Verb–noun function names, avoid generic names | Custom for a short banned-name list. Review intent and verb–noun fit. |
| Boolean names and state modeling | Review. Use `isX` / `hasX` for type guards and prefer discriminated unions over multiple booleans. |
| Plural collections, keyed-map suffixes | Custom candidate for narrow typed declarations. Review domain and naming exceptions. |
| Kebab-case filenames (e.g. `fetch-user.ts`), named for the main export | Existing `unicorn/filename-case` for casing. Custom for export/name pairing. Review what counts as main. |
| Avoid abbreviations | Existing `unicorn/name-replacements` for known names. Review domain literacy. |
| Single responsibility | Review |
| At most 15 paths through a function | Existing `complexity`, max 15, on TypeScript files, tests exempt |
| Functions at most 60–80 lines | Pending. ESLint `max-lines-per-function` is a candidate once an exact limit is chosen. |
| At most three parameters | Pending. ESLint `max-params` is a candidate. Review options shape and defaults. |
| Avoid boolean parameters | Pending. A custom rule could check declared boolean parameters. |
| Early returns and shallow nesting | `unicorn/prefer-early-return` enabled. `max-depth` is a candidate for the nesting limit. |
| Pure by default, I/O at boundaries | Review. Existing `boundaries/dependencies` can protect declared import boundaries. |
| Only non-obvious why comments, omit when in doubt | Custom `local/no-comments`. Review whether a one-line `// why: ...` comment is necessary and accurate. |
| A lint exception says why | Existing `@eslint-community/eslint-comments/require-description` on the three disable comment forms |
| Issue/PR refs only in TODO/FIXME exceptions | Custom `local/no-comments` bars issue numbers in why comments and permits standalone TODO/FIXME comments. |
| Strict TypeScript; avoid implicit any | Compiler `strict` and existing `@typescript-eslint/no-explicit-any` for explicit any |
| Precise unions and explicit nullability | Compiler `strictNullChecks` via `strict`. Review model precision and whether null and undefined carry clear meanings. |
| Prefer unions over enums in app code | Pending. `no-restricted-syntax` with `TSEnumDeclaration` is a candidate. |
| Readonly inputs and stable structures | Pending. Typed `@typescript-eslint/prefer-readonly-parameter-types` is a candidate for inputs. Review stable structures and necessary mutability. |
| Type-only imports and explicit public type re-exports | Pending. `@typescript-eslint/consistent-type-imports` and `@typescript-eslint/consistent-type-exports` are candidates. Review the intended public entry point. |
| No silent catches | Existing `no-empty` catches empty uncommented catches. Review catches that suppress errors with a comment, logging or a fallback. |
| Contextual throws, Result unions for recoverable flows, normalize I/O errors | Review |
| Focused modules, small public surface, index entry points, hide internals | Review. Existing restricted imports or boundaries can enforce paths once a project declares them. |
| Named exports; avoid default exports in libraries | Pending. `no-restricted-syntax` with `ExportDefaultDeclaration` is a candidate for libraries. The preset's Unicorn rules govern the form of default exports. |
| Prefer array methods for simple transforms, reduce only for accumulation, Map in hot paths | Review. Unicorn's blanket `no-array-reduce` cannot distinguish legitimate accumulation. |
| Guard invalid inputs, avoid negative conditionals | Review input guards. Enabled Unicorn rules cover some negative conditionals, comparisons and array predicates. |
| Small duplication is fine, abstract on third repetition | Review |
| Only trivial inline numbers, including an explicit percentage exception | Pending. `@typescript-eslint/no-magic-numbers` is a candidate once exceptions are configured. |
| Prefer async/await to then chains | Review |
| Handle promises and use async callbacks in compatible positions | Existing type-aware `@typescript-eslint/no-floating-promises` and `@typescript-eslint/no-misused-promises`; async JSX event handlers allowed, test files exempt |
| Parallelize independent tasks, limit concurrency, propagate cancellation | Review |
| Immutable updates, contained local mutation, explicit state flow | Review. No general preset rule for immutable updates. |
| Enumerable styling uses data attributes and Tailwind variants | Pending. A custom check could catch obvious conditional class strings. |
| Define variants with cva, avoid class-string resolver functions | Pending. A custom check could catch recognizable class helpers and ternary chains. |
| Named block-bodied JSX handlers | `structure/jsx-arrow-body` |
| Feature import layers and parent-only sub-feature imports | `boundaries/dependencies` through `featureBoundaries` |
| Flat shared, feature and sub-feature folders | `structure/allowed-folders` |
| Hook file location | `structure/hook-location` |
| One React component per JSX file | `react/no-multi-comp` through `reactStructure` |
| Behavior-focused tests, representative fixtures, edge cases before refactors | Review |
| Measure before optimizing, prefer clarity | Review |
| TypeScript baseline | Compiler checks. Adopt Pocock’s base and `noImplicitOverride` now. Roll out `noUncheckedIndexedAccess` via cleanup PRs per project. Leave out `exactOptionalPropertyTypes`. |
| Auto-format and pass hooks | Existing Prettier, lint and typecheck commands. Hook/CI policy belongs in repo configuration. |
| File length | Existing `max-lines`, 300 lines excluding blanks and comments |

## Decisions (2026-12-12)

- Use kebab-case filenames, with framework-specific exceptions in repo config.
- Review boolean names and async/await style. Lint early returns and enable the two type-aware promise rules.
- Adopt the Pocock base now: `esModuleInterop`, `skipLibCheck`, ES2022 target, `allowJs`, `resolveJsonModule`, forced module detection, `isolatedModules`, `verbatimModuleSyntax`, `strict` and `noImplicitOverride`. Configure emit, module and libraries per runtime. Roll out `noUncheckedIndexedAccess` separately, one clean-up PR per area. Leave out `exactOptionalPropertyTypes`.
- Use inline type specifiers in mixed imports, so one import per module (`no-duplicate-imports`) still holds.
