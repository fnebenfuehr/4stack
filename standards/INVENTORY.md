# Coding standards inventory

Every standard and how it is checked: a preset rule, the compiler, or review.
A rule enforces the stated mechanical subset only; review covers the remaining
judgment.

| Standard | How it is checked |
| --- | --- |
| Clarity over cleverness, domain intent and conflict rationale | Review |
| Verb–noun function names, avoid generic names | Custom for a short banned-name list. Review intent and verb–noun fit. |
| Boolean names and state modeling | Review. Use `isX` / `hasX` for type guards and prefer discriminated unions over multiple booleans. |
| Plural collections, keyed-map suffixes | Custom for narrow typed declarations. Review domain and naming exceptions. |
| Kebab-case filenames (e.g. `fetch-user.ts`), named for the main export | Existing `unicorn/filename-case` for casing. Custom for export/name pairing. Review what counts as main. |
| Avoid abbreviations | Existing `unicorn/name-replacements` for known names. Review domain literacy. |
| Single responsibility | Review |
| Functions at most 60–80 lines | Existing `max-lines-per-function`. Choose an exact limit. |
| At most three parameters | Existing `max-params`. Review options shape and defaults. |
| Avoid boolean parameters | Custom for declared boolean parameters. Review alternatives. |
| Early returns and shallow nesting | Existing `unicorn/prefer-early-return` and `max-depth`. Review guard placement. |
| Pure by default, I/O at boundaries | Review. Existing `boundaries/dependencies` can protect declared import boundaries. |
| Only non-obvious why comments, omit when in doubt | Custom `local/no-comments`. Review whether a one-line `// why: ...` comment is necessary and accurate. |
| Issue/PR refs only in TODO/FIXME exceptions | Custom `local/no-comments` bars issue numbers in why comments and permits standalone TODO/FIXME comments. |
| Strict TypeScript; avoid implicit any | Compiler `strict` and existing `@typescript-eslint/no-explicit-any` for explicit any |
| Precise unions and explicit nullability | Compiler `strictNullChecks` via `strict`. Review model precision and whether null and undefined carry clear meanings. |
| Prefer unions over enums in app code | Existing `no-restricted-syntax` with `TSEnumDeclaration`. Review union versus const-object choices. |
| Readonly inputs and stable structures | Existing typed `@typescript-eslint/prefer-readonly-parameter-types`. Review stable data outside parameters and necessary mutability. |
| Type-only imports and explicit public type re-exports | Existing `@typescript-eslint/consistent-type-imports` and `@typescript-eslint/consistent-type-exports`. Review the intended public entry point. |
| No silent catches | Existing `no-empty` catches empty uncommented catches. Review catches that suppress errors with a comment, logging or a fallback. |
| Contextual throws, Result unions for recoverable flows, normalize I/O errors | Review |
| Focused modules, small public surface, index entry points, hide internals | Review. Existing restricted imports or boundaries can enforce paths once a project declares them. |
| Named exports; avoid default exports in libraries | Existing `no-restricted-syntax` with `ExportDefaultDeclaration`, scoped to libraries |
| Prefer array methods for simple transforms, reduce only for accumulation, Map in hot paths | Review. Unicorn's blanket `no-array-reduce` cannot distinguish legitimate accumulation. |
| Guard invalid inputs, avoid negative conditionals | Review input guards. Existing `no-negated-condition` covers negated two-branch shapes. |
| Small duplication is fine, abstract on third repetition | Review |
| Only trivial inline numbers, including an explicit percentage exception | Existing `@typescript-eslint/no-magic-numbers`, configure allowed literals and practical syntactic exceptions. Review grouping, locality and public visibility. |
| Prefer async/await to then chains | Review |
| Handle promises and use async callbacks in compatible positions | Existing type-aware `@typescript-eslint/no-floating-promises` and `@typescript-eslint/no-misused-promises`; async JSX event handlers allowed, test files exempt |
| Parallelize independent tasks, limit concurrency, propagate cancellation | Review |
| Immutable updates, contained local mutation, explicit state flow | Review. Typed readonly parameters cover some accidental mutation. |
| Enumerable styling uses data attributes and Tailwind variants | Custom for obvious inline conditional class strings. Review the correct selector and dynamic style exceptions. |
| Define variants with cva, avoid class-string resolver functions | Custom for recognizable class helpers and ternary chains. Review when cva is warranted and one-off exceptions. |
| Hoist logic from JSX props, keep direct handlers and single-call arrows | Custom JSX expression check with explicit exceptions |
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
