---
name: wiki-maintain
description: Modify existing Wiki resources and governance through reviewed candidates and deterministic migration.
---
# Wiki maintenance

1. Retrieve the canonical resource and applicable governance rules by ID; identify dependencies with relationship indexes.
2. Make changes in an isolated workspace. Never overwrite approved historical versions or edit generated indexes by hand.
3. For schema/governance changes, preserve the previous validator and create a migration candidate. Validate the change process against the old rules and the result against the new rules.
4. Run structure, completeness, relation, index, API and regression checks as appropriate. Document test evidence.
5. Apply F1/F2/F3 classification; F3 needs genuine human identity verification. A Codex-written approval file is not human approval.
6. Promote only through an authorized publisher. Regenerate indexes and QMD data after release.
