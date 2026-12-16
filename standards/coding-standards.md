# Coding Standards — Modern Clean TypeScript

Agents and humans must follow this document. If unclear, prefer clarity over cleverness.

## Naming and structure

- Name by intent and domain, not implementation. Use verb–noun function names and avoid abbreviations that obscure intent.
- Files export one main thing. Name the file for that export in kebab-case (e.g. `fetch-user.ts` for `fetchUser`). Keep modules focused on one capability or domain slice.
- Single responsibility. When an options object is warranted, choose clear defaults. Split functions when it makes the operation clearer.
- At most 15 paths through a function (lint: `complexity`). Over it: pin the behaviour with a test, then reshape. Where the shape is deliberate, disable the line with a reason.
- Pure by default. Isolate I/O at boundaries.

- Keep imports within the declared layers. Routes compose features and shared
  code. Shared code stays independent of features. A parent feature owns access
  to its sub-features, so callers across the app stay independent of those details.
- Use `components`, `hooks` and `lib` for shared code and each feature.
  Give non-component, non-hook code one home in `lib`. Keep code and colocated
  tests flat within each folder so readers can find files without learning a
  local layout. Shared `components/ui` houses shadcn files. Routes follow the
  framework's layout.
- Add a sub-feature only when its parent has grown enough to benefit from a
  separate slice. Use the same folders and keep it one level deep. It may
  import its own files, its parent's files and shared code.
- Put `use-*.ts(x)` under a hooks folder so callers know where to find hooks
  and can distinguish them from regular helpers.
- Give block-bodied JSX handlers a name so markup shows the action without
  embedding its control flow. Keep short expression handlers inline.
- Keep one React component per file so each component has a discoverable home.
  Framework route modules and vendored UI may keep their own layout.

## Comments

- Code is the source of truth, not comments. Make intent clear through names and structure.
- Say it with a name, a type or a test. Keep only a reason the code cannot show, as one short `// why: ...` line without issue numbers.
- A lint exception says why on its line: `// eslint-disable-next-line <rule> -- <reason>` (lint: `require-description`).

## Types and errors

- Use `isX` / `hasX` for type guards. Prefer discriminated unions over multiple booleans that represent one state. Model data precisely. Represent nullability explicitly and avoid ambiguous null and undefined.
- Prefer immutable updates (spread, map). Keep local, obvious mutations contained. Avoid hidden shared state and pass data explicitly.
- No silent catches. Throw with clear context, including identifiers and domain info, or return Result-like unions for recoverable flows.
- Wrap third-party I/O and normalize errors at module boundaries.

## Collections and flow

- Prefer map, filter, find, some and every for simple transforms. Use reduce only for true accumulations. Otherwise use map with Object.fromEntries or a loop.
- Build a Map for hot-path keyed lookups or deduplication.
- Guard invalid inputs. Accept small duplication and abstract on the third repetition.
- Group related constants with a const object; export only when part of public API.
- Prefer async/await over `.then` chains.
- Run independent tasks in parallel with Promise.all and limit concurrency when needed.
- Thread AbortSignal in options for cancelable I/O and pass it downstream.

## Testing and performance

- One example-focused test per behavior. Pin edge cases before refactors.
- Test public behavior and use narrow, realistic fixtures.
- Measure before optimizing. Prefer clarity and make performance-oriented changes when profiling supports them.

If a rule conflicts, prefer readability and domain clarity, and document the decision.

## Not linted yet

A rule leaves this section when the preset enforces it.

- Collections plural (users), maps byId/byKey (usersById).
- Keep functions small (≤ 60–80 lines).
- ≤ 3 parameters; otherwise use a single options object with defaults.
- Avoid boolean parameters; prefer options object or split into clearer functions.
- Keep nesting shallow (≈ 3 levels max).
- Prefer unions over enums in app code; use const objects + type inference when needed.
- Mark inputs and stable structures readonly where possible.
- Use import type for types. Re-export public types explicitly from index files.
- Named exports preferred; minimize public surface via index.ts. Hide internals.
- Avoid default exports in libraries; prefer named for clarity and refactors.
- Inline only trivial values (0, 1, -1, 2, 100%). Name all other constants near usage.
- Style enumerable states via `data-*` attributes + Tailwind variant selectors, not className ternaries. Set `data-state="on"` / `data-active` on the element and style declaratively (`data-[state=on]:bg-primary`). Truly dynamic, non-enumerable values (computed widths) may use the `style` prop.
- Define variants with `cva()` (size, intent, tone → `variants` map). Never write helper functions or ternary chains that resolve and return class strings. A single static class string or a one-off boolean does not need cva — no ceremony.
- Keep JSX props clean. If a prop value contains logic (comparison, ternary, `&&`/`||`, multi-step expression), hoist it into a named variable or `handleX` function above the JSX. Trivial passthroughs (`onChange={setValue}`) and single-call arrows (`onClick={() => join(id)}`) stay inline.
