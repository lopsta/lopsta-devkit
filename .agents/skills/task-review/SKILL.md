---
name: task-review
description: Independently review one implementation task for requirement fidelity, quality and evidence.
---
# Independent task review

1. Use a fresh Codex session with read-only permissions; do not reuse the implementation agent context.
2. Verify exactly the approved task scope, acceptance criteria and reference provenance.
3. Inspect the actual code, diff, API docs, test specifications and *executed* test results.
4. Report separately: specification fidelity, implementation quality, security, maintainability and documentation accuracy.
5. Output structured PASS/FAIL and concrete findings. An exit code alone is not a review pass.
6. Never modify the candidate or issue F3 approval. Report uncertainty instead of inventing test evidence.
