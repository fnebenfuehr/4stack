# Coding Standards — Modern Clean TypeScript

Agents and humans must follow this document. If unclear, prefer clarity over cleverness.

## Naming and structure

- Name by intent and domain, not implementation. Use verb–noun function names and avoid abbreviations that obscure intent.
- Files export one main thing. Name the file for that export in kebab-case (e.g. `fetch-user.ts` for `fetchUser`). Keep modules focused on one capability or domain slice. Minimize the public surface and hide internals.
- Single responsibility. When an options object is warranted, choose clear defaults. Split functions when it makes the operation clearer.
- Pure by default. Isolate I/O at boundaries.

## Comments

- Code is the source of truth, not comments. Make intent clear through names and structure.
- Say it with a name, a type or a test. Keep only a reason the code cannot show, as one short `// why: ...` line without issue numbers.

## Types and errors

- Use `isX` / `hasX` for type guards. Prefer discriminated unions over multiple booleans that represent one state. Model data precisely. Represent nullability explicitly and avoid ambiguous null and undefined.
- Mark stable structures readonly where possible. Make necessary local mutation obvious and contained. Avoid hidden shared state and pass data explicitly.
- No silent catches. Throw with clear context, including identifiers and domain info, or return Result-like unions for recoverable flows.
- Wrap third-party I/O and normalize errors at module boundaries.

## Collections and flow

- Prefer map, filter, find, some and every for simple transforms. Use reduce only for true accumulations. Otherwise use map with Object.fromEntries or a loop.
- Build a Map for hot-path keyed lookups or deduplication.
- Guard invalid inputs. Accept small duplication and abstract on the third repetition.
- Group related constants near usage. Export only when part of the public API.
- Prefer async/await over `.then` chains.
- Run independent tasks in parallel with Promise.all and limit concurrency when needed.
- Thread AbortSignal in options for cancelable I/O and pass it downstream.

## React and styling

- Style enumerable states via data attributes and Tailwind variant selectors. Truly dynamic, non-enumerable values may use the style prop.
- Define reusable style variants with cva. A single static class string or a one-off boolean does not need cva.

## Testing and performance

- One example-focused test per behavior. Pin edge cases before refactors.
- Test public behavior and use narrow, realistic fixtures.
- Measure before optimizing. Prefer clarity and make performance-oriented changes when profiling supports them.

If a rule conflicts, prefer readability and domain clarity, and document the decision.
