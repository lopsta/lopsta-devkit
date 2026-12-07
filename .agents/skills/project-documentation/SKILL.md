---
name: project-documentation
description: Document JavaScript applications and public APIs comprehensively using JSDoc and progressive disclosure.
---
# Project and API documentation

1. Begin with the product purpose, functional boundaries, architecture, feature descriptions and architecture decision records.
2. Document every public class, function, callback and parameter in JSDoc: intent, semantics, valid values, returns, errors, side effects and examples where pertinent.
3. Keep API signatures rooted in source JSDoc/AST; do not manually duplicate an independent API contract.
4. Run `node bin/devkit.mjs docs validate` and `node bin/devkit.mjs docs api`.
5. Limit independent review context to changed files, their requirements, related code and tests. Ask a fresh reviewer to verify accuracy; never confuse AI opinion with deterministic proof.
6. Finish a task only once code, tests and documentation are mutually consistent and reviewer evidence is recorded.
