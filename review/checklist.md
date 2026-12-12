# Code review checklist

Apply the judgment calls in [Coding Standards](../standards/coding-standards.md)
to each PR. Use configured checks for mechanical rules.

- Do names and public APIs fit the domain? Are type guards named `isX` / `hasX`? Would a discriminated union clarify state represented by multiple booleans?
- Are comments necessary? Do types, nullability and error handling describe what can happen?
- Are I/O, state and cancellation owned in the right places? Is async/await used where it reads more clearly than a `.then` chain?
- Do the collections, control flow and styling make the behavior easy to follow?
- Do tests cover public behavior and relevant edge cases? Do measurements support performance-driven complexity?
- Is any standards exception justified?
