---
name: wiki-author
description: Create resource candidates under the four canonical Wiki types without self-approval.
---
# Wiki authoring

1. Read `wiki/documents/governance/resource-standard.md`, `documentation-standard.md`, `relationship-standard.md` and `maintenance-standard.md` using section retrieval.
2. Identify one coherent functional unit (M-02); never create resources for every method.
3. Generate candidate using `node bin/devkit.mjs wiki create --type <document|code|visual|action> --id <ID> --title <TITLE> --summary <SUMMARY>`. Use `--dry-run` to inspect first.
4. Fill common and type-specific H2 sections with complete and accurate descriptions. Keep canonical code, visual and tool artifacts in their proper directories.
5. Add directed typed relationships from the approved vocabulary. Do not invent targets.
6. Run `node bin/devkit.mjs wiki validate --level complete`, `node bin/devkit.mjs wiki index` and `npm test`.
7. Leave new resources in `candidate`. Independent review and K-02 release gates determine promotion.
