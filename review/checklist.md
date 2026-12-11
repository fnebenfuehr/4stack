# Code review checklist

Apply the judgment calls in [Coding Standards](../standards/coding-standards.md)
to each PR. Use configured checks for mechanical rules.

- Do the names, module responsibilities and public API fit the domain?
- Are comments necessary? Do types, nullability and error handling describe what can happen?
- Are I/O, state, mutation, concurrency and cancellation owned in the right places?
- Do the collections, control flow and styling make the behavior easy to follow?
- Do tests cover public behavior and relevant edge cases? Do measurements support performance-driven complexity?
- Is any standards exception justified?
