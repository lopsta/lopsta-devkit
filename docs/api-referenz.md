# JavaScript-API-Referenz

Aus JavaScript-AST und Quell-JSDoc abgeleitete Referenz. Neu erzeugen: `node docs__neu/generate-api.mjs`.

Der Umfang umfasst Root-Module, eingebundenen DevKit-Kern, Inventar, Publication, Generator, Modell-Download, Electron-Integration und Referenz-Snapshot. Drittanbieterpakete und das unverändert übernommene IPC-Tarball werden nicht als eigene DevKit-API dupliziert. Die Integrationsgrenze des IPC beschreibt die Architektur.

Parameter, Rückgaben, Fehler und Seiteneffekte stehen in den unverändert übernommenen JSDoc-Verträgen. Fehlende Angaben im Quellvertrag werden nicht erfunden. Module ohne statische ES-Exporte können Einstiegspunkte oder CommonJS-Module sein. Die Erschließungsdiagnosen sind keine Freigabe.

Anwendungsbeispiele und Verhaltenserläuterungen für Exporte ohne vollständiges Quell-JSDoc: [API-Ergänzungen](api-ergaenzungen.md).

## Module

- [src/development-doctor.mjs](../src/development-doctor.mjs)
- [src/qualification-doctor.mjs](../src/qualification-doctor.mjs)
- [src/tasks.mjs](../src/tasks.mjs)
- [vendor/devkit-0.2.0/src/docs/api.mjs](../vendor/devkit-0.2.0/src/docs/api.mjs)
- [vendor/devkit-0.2.0/src/docs/d1.mjs](../vendor/devkit-0.2.0/src/docs/d1.mjs)
- [vendor/devkit-0.2.0/src/security/paths.mjs](../vendor/devkit-0.2.0/src/security/paths.mjs)
- [vendor/devkit-0.2.0/src/tools/doctor.mjs](../vendor/devkit-0.2.0/src/tools/doctor.mjs)
- [vendor/devkit-0.2.0/src/tools/process.mjs](../vendor/devkit-0.2.0/src/tools/process.mjs)
- [vendor/devkit-0.2.0/src/wiki/contract.mjs](../vendor/devkit-0.2.0/src/wiki/contract.mjs)
- [vendor/devkit-0.2.0/src/wiki/create.mjs](../vendor/devkit-0.2.0/src/wiki/create.mjs)
- [vendor/devkit-0.2.0/src/wiki/frontmatter.mjs](../vendor/devkit-0.2.0/src/wiki/frontmatter.mjs)
- [vendor/devkit-0.2.0/src/wiki/index.mjs](../vendor/devkit-0.2.0/src/wiki/index.mjs)
- [vendor/devkit-0.2.0/src/wiki/schema.mjs](../vendor/devkit-0.2.0/src/wiki/schema.mjs)
- [vendor/devkit-0.2.0/src/wiki/search.mjs](../vendor/devkit-0.2.0/src/wiki/search.mjs)
- [vendor/devkit-0.2.0/src/wiki/sections.mjs](../vendor/devkit-0.2.0/src/wiki/sections.mjs)
- [vendor/devkit-0.2.0/src/wiki/store.mjs](../vendor/devkit-0.2.0/src/wiki/store.mjs)
- [qualification/release/inventory.mjs](../qualification/release/inventory.mjs)
- [qualification/publication/publication.mjs](../qualification/publication/publication.mjs)
- [qualification/publication/reference/trust.mjs](../qualification/publication/reference/trust.mjs)
- [qualification/generator/generate.mjs](../qualification/generator/generate.mjs)
- [qualification/generator/test-publication.mjs](../qualification/generator/test-publication.mjs)
- [qualification/electron/src/endpoints.js](../qualification/electron/src/endpoints.js)
- [qualification/electron/src/main.js](../qualification/electron/src/main.js)
- [qualification/electron/src/preload.js](../qualification/electron/src/preload.js)
- [qualification/electron/src/renderer-url.js](../qualification/electron/src/renderer-url.js)
- [qualification/electron/src/renderer.jsx](../qualification/electron/src/renderer.jsx)
- [scripts/model-download.mjs](../scripts/model-download.mjs)
- [references/kantoor/src/main/desktop.js](../references/kantoor/src/main/desktop.js)
- [references/kantoor/src/preload.cjs](../references/kantoor/src/preload.cjs)
- [references/kantoor/src/renderer/ipc/client.js](../references/kantoor/src/renderer/ipc/client.js)
- [references/kantoor/src/renderer/state/WorkspaceProvider.jsx](../references/kantoor/src/renderer/state/WorkspaceProvider.jsx)

## src/development-doctor.mjs

Quelle: [src/development-doctor.mjs](../src/development-doctor.mjs).

### developmentDoctor

Art: `function`; Quellzeile: 14.

Parameterbindung aus AST: `developmentDoctor(root)`.

```javascript
/**
 * Diagnose prerequisites for explicitly authorized local candidate generation only.
 * Reads the exact template evidence and probes Node/npm availability. Publication,
 * identity, QMD and OS certification are outside this bounded diagnostic scope.
 * A passing result does not assert network permission or installation/build success
 * for a newly generated project. Does not write files or execute evidence commands.
 * @param {string} root DevKit workspace containing the qualified template evidence.
 * @returns {Array<{component:string,status:string,detail:string}>} Local prerequisites
 * with VERIFIED/AVAILABLE/INFO or BLOCKED; caller maps BLOCKED to exit2.
 */
```


## src/qualification-doctor.mjs

Quelle: [src/qualification-doctor.mjs](../src/qualification-doctor.mjs).

### qualificationDoctor

Art: `function`; Quellzeile: 20.

Parameterbindung aus AST: `qualificationDoctor(root)`.

```javascript
/**
 * Diagnose the specific reviewed Electron candidate without granting publication.
 * Pins the reviewed manifest digest in code and verifies all 42 referenced files.
 * This mutable local consumer is not an external trust anchor. It reads evidence,
 * never executes its commands, and does not repeat the historical runtime tests.
 * Missing, changed or inaccessible evidence becomes BLOCKED rather than throwing.
 * The user decision is reported as a local transcription, not authenticated identity.
 * @param {string} root Existing repository directory containing the qualification.
 * @returns {Array<{component:string,status:string,detail:string}>} Technical evidence,
 * recorded decision and separately blocked publication prerequisites.
 */
```


## src/tasks.mjs

Quelle: [src/tasks.mjs](../src/tasks.mjs).

### summarizeTasks

Art: `function`; Quellzeile: 7.

Parameterbindung aus AST: `summarizeTasks(tasks)`.

```javascript
/**
 * Count open and completed tasks without modifying the input or accessing files.
 * @param {Array<{title:string,done:boolean}>} tasks Tasks with nonempty titles and explicit completion flags.
 * @returns {{total:number,open:number,done:number}} Counts; an empty list produces three zeroes.
 * @throws {TypeError} If the list or any task has an invalid shape.
 */
```


## vendor/devkit-0.2.0/src/docs/api.mjs

Quelle: [vendor/devkit-0.2.0/src/docs/api.mjs](../vendor/devkit-0.2.0/src/docs/api.mjs).

### loadAstParser

Art: `function`; Quellzeile: 8.

Parameterbindung aus AST: `loadAstParser()`.

```javascript
/**
 * Load TypeScript's JavaScript AST parser from a locally installed dependency.
 * No TypeScript application source code is generated.
 * @returns {object} TypeScript compiler API.
 */
```

### inspectJavaScript

Art: `function`; Quellzeile: 24.

Parameterbindung aus AST: `inspectJavaScript(source, file, ts)`.

```javascript
/**
 * Produce an AST-grounded public API inventory for JavaScript modules.
 * @param {string} source - JavaScript source.
 * @param {string} file - Relative source filename.
 * @param {object} [ts] - Optional injected AST implementation for deterministic tests.
 * @returns {{file:string,exports:Array<object>,errors:string[]}} API inventory and D1 findings.
 */
```

### buildApiIndex

Art: `function`; Quellzeile: 100.

Parameterbindung aus AST: `buildApiIndex(sourceRoot, output, additionalRoots)`.

```javascript
/**
 * Build deterministic API JSON and Markdown from a source tree.
 * @param {string} sourceRoot - Root of JS files.
 * @param {string} output - Destination directory.
 * @param {string[]} [additionalRoots] - Additional canonical package source trees; paths are relative to sourceRoot in the index.
 * @returns {{files:number,errors:string[]}} Build result.
 */
```


## vendor/devkit-0.2.0/src/docs/d1.mjs

Quelle: [vendor/devkit-0.2.0/src/docs/d1.mjs](../vendor/devkit-0.2.0/src/docs/d1.mjs).

### validateDocumentation

Art: `function`; Quellzeile: 7.

Parameterbindung aus AST: `validateDocumentation({root,out})`.

```javascript
/**
 * Run deterministic documentation checks; missing runtimes produce BLOCKED not PASS.
 * @param {{root:string,out:string}} options - Project root and derived API destination.
 * @returns {{ok:boolean,checks:Array<object>,errors:string[]}} D1 report.
 */
```

### makeReviewBrief

Art: `function`; Quellzeile: 19.

Parameterbindung aus AST: `makeReviewBrief(task)`.

```javascript
/**
 * Create a bounded independent D2 reviewer brief; a real fresh Codex session
 * must run this brief before D2 can be marked complete.
 * @param {{changed:string[],requirements:string[],tests:string[]}} task - Verified scope.
 * @returns {string} Review prompt.
 */
```


## vendor/devkit-0.2.0/src/security/paths.mjs

Quelle: [vendor/devkit-0.2.0/src/security/paths.mjs](../vendor/devkit-0.2.0/src/security/paths.mjs).

### securePath

Art: `function`; Quellzeile: 9.

Parameterbindung aus AST: `securePath(root, target)`.

```javascript
/**
 * Refuse path traversal or symlink escapes from a workspace. This is a defense
 * for registered tools, NOT an OS sandbox against arbitrary code execution.
 * @param {string} root - Authorized absolute workspace.
 * @param {string} target - Proposed path (absolute or relative to root).
 * @returns {string} Verified resolved target path.
 */
```

### writeExclusive

Art: `function`; Quellzeile: 24.

Parameterbindung aus AST: `writeExclusive(root, relative, content)`.

```javascript
/** Safe exclusive file creation; refuses overwrite. @param {string} root Trusted root. @param {string} relative Target relative path. @param {string} content Contents. @returns {string} Created absolute path. */
```


## vendor/devkit-0.2.0/src/tools/doctor.mjs

Quelle: [vendor/devkit-0.2.0/src/tools/doctor.mjs](../vendor/devkit-0.2.0/src/tools/doctor.mjs).

### doctor

Art: `function`; Quellzeile: 11.

Parameterbindung aus AST: `doctor(root)`.

```javascript
/**
 * Detect execution prerequisites without equating installation with acceptance.
 * External identity, sandbox and runtime proofs remain explicitly BLOCKED.
 * @param {string} root DevKit root.
 * @returns {Array<{component:string,status:string,detail:string}>} Actual probes and outstanding evidence.
 */
```


## vendor/devkit-0.2.0/src/tools/process.mjs

Quelle: [vendor/devkit-0.2.0/src/tools/process.mjs](../vendor/devkit-0.2.0/src/tools/process.mjs).

### resolveNpmCli

Art: `function`; Quellzeile: 12.

Parameterbindung aus AST: `resolveNpmCli()`.

```javascript
/**
 * Resolve npm's JavaScript entry point without executing a Windows shell shim.
 * Only the Node installation, npm's own invocation path and PATH installations
 * are considered. Missing installations fail explicitly; no download occurs.
 * @returns {string} Absolute path to npm-cli.js.
 * @throws {Error} When npm cannot be located.
 */
```

### spawnCommand

Art: `function`; Quellzeile: 30.

Parameterbindung aus AST: `spawnCommand(command, args, options)`.

```javascript
/**
 * Run an executable with literal arguments and no shell expansion. npm uses
 * the current Node executable on every platform, avoiding .cmd/.ps1 handling.
 * @param {string} command Executable name or absolute path.
 * @param {string[]} args Literal command arguments.
 * @param {object} [options] spawnSync options, excluding shell overrides.
 * @returns {object} Process result including status, output and launch errors.
 */
```


## vendor/devkit-0.2.0/src/wiki/contract.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/contract.mjs](../vendor/devkit-0.2.0/src/wiki/contract.mjs).

### RESOURCE_TYPES

Art: `variable`; Quellzeile: 3.

```javascript
/** Allowed canonical categories of wiki resources. */
```

### STATES

Art: `variable`; Quellzeile: 5.

```javascript
/** Allowed lifecycle states; publish authority is enforced separately. */
```

### REL_TYPES

Art: `variable`; Quellzeile: 7.

```javascript
/** Whitelisted directed relation categories. */
```

### ID_PATTERN

Art: `variable`; Quellzeile: 9.

```javascript
/** Stable canonical ID shape. */
```

### validateMetadata

Art: `function`; Quellzeile: 12.

Parameterbindung aus AST: `validateMetadata(m)`.

```javascript
/** Validate resource metadata including profile and artifact declarations. @param {object} m Resource metadata. @returns {string[]} Diagnostic strings. */
```

### validateRelationships

Art: `function`; Quellzeile: 36.

Parameterbindung aus AST: `validateRelationships(byId)`.

```javascript
/**
 * Validate relations and prohibit directed dependency/replacement cycles.
 * @param {Map<string,{meta:object}>} byId - Registry.
 * @returns {Array<{id:string,code:string}>} Diagnostics.
 */
```


## vendor/devkit-0.2.0/src/wiki/create.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/create.mjs](../vendor/devkit-0.2.0/src/wiki/create.mjs).

### createResource

Art: `function`; Quellzeile: 11.

Parameterbindung aus AST: `createResource(wikiRoot, data, opts)`.

```javascript
/**
 * Create a nonapproved wiki resource. Never invent content or overwrite a file.
 * @param {string} wikiRoot - Existing wiki root.
 * @param {object} data - Resource metadata (id, type, title, summary, etc.).
 * @param {{dryRun?:boolean}} [opts] Safety controls.
 * @returns {{file:string,content:string,created:boolean}} Creation plan/result.
 */
```


## vendor/devkit-0.2.0/src/wiki/frontmatter.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/frontmatter.mjs](../vendor/devkit-0.2.0/src/wiki/frontmatter.mjs).

### parseFrontmatter

Art: `function`; Quellzeile: 11.

Parameterbindung aus AST: `parseFrontmatter(markdown)`.

```javascript
/**
 * Parse the restricted, non-executable YAML 1.2 frontmatter accepted by the Wiki.
 * JSON-flow objects are accepted unchanged. Conventional mappings, nested mappings,
 * scalar sequences, quoted strings, booleans and numbers are supported. Anchors,
 * tags, block scalars, implicit dates and complex keys are deliberately rejected.
 * This is an intentionally restricted dialect, NOT a full YAML implementation.
 * @param {string} markdown - Complete Markdown including frontmatter delimiters.
 * @returns {{meta:object,body:string}} Parsed metadata and Markdown body.
 * @throws {Error} On malformed or unsupported YAML or missing delimiters.
 */
```

### parseRestrictedYaml

Art: `function`; Quellzeile: 27.

Parameterbindung aus AST: `parseRestrictedYaml(source)`.

```javascript
/**
 * Read an intentionally bounded YAML mapping grammar without executing arbitrary
 * constructors, aliases, tags or commands. Duplicate keys are always rejected.
 * @param {string} source - Frontmatter source without delimiters.
 * @returns {object} Parsed mapping.
 */
```

### writeFrontmatter

Art: `function`; Quellzeile: 118.

Parameterbindung aus AST: `writeFrontmatter(meta, body)`.

```javascript
/**
 * Serialize frontmatter to the supported YAML-1.2 JSON-flow representation.
 * @param {object} meta - Machine-readable metadata.
 * @param {string} body - Markdown body.
 * @returns {string} Full resource file.
 */
```


## vendor/devkit-0.2.0/src/wiki/index.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/index.mjs](../vendor/devkit-0.2.0/src/wiki/index.mjs).

### resourceLine

Art: `function`; Quellzeile: 3.

Parameterbindung aus AST: `resourceLine(r)`.

```javascript
/** Create one canonical, generated index entry. @param {object} r Wiki resource. @returns {string} Markdown row with reference metadata. */
```

### makeIndexes

Art: `function`; Quellzeile: 10.

Parameterbindung aus AST: `makeIndexes(registry, splitThreshold)`.

```javascript
/**
 * Compute deterministic functional/technological hierarchies. Max four index levels.
 * @param {Map<string,object>} registry - Validated resources.
 * @param {number} [splitThreshold=8] - Maximum entries before a single subindex split.
 * @returns {Map<string,string>} Generated relative Markdown paths and text.
 */
```

### slug

Art: `function`; Quellzeile: 42.

Parameterbindung aus AST: `slug(input)`.

```javascript
/** Slugify a display-only index term without changing canonical IDs. @param {string} input Term. @returns {string} Filename-safe slug. */
```

### saveIndexes

Art: `function`; Quellzeile: 44.

Parameterbindung aus AST: `saveIndexes(root, indexes, check)`.

```javascript
/** Write or compare generated indexes. @param {string} root Wiki root. @param {Map<string,string>} indexes Generated content. @param {boolean} [check=false] Validate only. @returns {string[]} Changed paths. */
```


## vendor/devkit-0.2.0/src/wiki/schema.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/schema.mjs](../vendor/devkit-0.2.0/src/wiki/schema.mjs).

### validateJsonSchema

Art: `function`; Quellzeile: 10.

Parameterbindung aus AST: `validateJsonSchema(value, schema, options)`.

```javascript
/**
 * Validate a limited, declared JSON Schema subset. This is NOT a replacement
 * for Ajv's general JSON Schema support; unknown keywords fail closed.
 * @param {unknown} value Data under review.
 * @param {object} schema JSON Schema subset.
 * @param {{base?:string,path?:string}} [options] Path resolver configuration.
 * @returns {string[]} Validation diagnostics.
 */
```

### validateResourceSchema

Art: `function`; Quellzeile: 32.

Parameterbindung aus AST: `validateResourceSchema(meta, schemaDir)`.

```javascript
/** Validate resource frontmatter using its actual JSON schema. @param {object} meta Resource metadata. @param {string} schemaDir Schema directory. @returns {string[]} Errors. */
```


## vendor/devkit-0.2.0/src/wiki/search.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/search.mjs](../vendor/devkit-0.2.0/src/wiki/search.mjs).

### searchWiki

Art: `function`; Quellzeile: 14.

Parameterbindung aus AST: `searchWiki(registry, query, options)`.

```javascript
/**
 * Reference-first selection: search exact ID, metadata, then optional QMD fallback.
 * Returned results are untrusted candidates, never authorization.
 * @param {Map<string,object>} registry - Canonical resources.
 * @param {string} query - Functional requirement, text or resource ID.
 * @param {{qmd?:(q:string)=>Array<object>|null,threshold?:number}} [options] Search adapters and threshold.
 * @returns {{source:string,results:Array<object>,fallbackUsed:boolean}} Ranked result metadata.
 */
```

### queryQmd

Art: `function`; Quellzeile: 52.

Parameterbindung aus AST: `queryQmd(query, opts)`.

```javascript
/**
 * Execute a QMD query with argument array (never shell interpolation).
 * @param {string} query - Untrusted natural-language search query.
 * @param {{command?:string,entryPoint?:string,cwd?:string,env?:object,timeout?:number}} [opts] QMD executable settings; a local JS entry is launched through Node without shell shims.
 * @returns {object[]} Normalized untrusted search hits.
 */
```


## vendor/devkit-0.2.0/src/wiki/sections.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/sections.mjs](../vendor/devkit-0.2.0/src/wiki/sections.mjs).

### COMMON

Art: `property`; Quellzeile: 2.

Parameterbindung aus AST: `COMMON()`.

```javascript
/** Canonical section names. Generated indices address H2 sections by these stable keys. */
```

### EXTENSIONS

Art: `property`; Quellzeile: 9.

Parameterbindung aus AST: `EXTENSIONS()`.

```javascript
/** Type-specific canonical headings (common headings are kept separately). */
```

### requiredSections

Art: `function`; Quellzeile: 31.

Parameterbindung aus AST: `requiredSections(type, visualLevel)`.

```javascript
/**
 * Return required canonical H2 section keys and titles for a resource.
 * @param {'document'|'code'|'action'|'visual'} type - Resource category.
 * @param {'V1'|'V2'|'V3'} [visualLevel] - Applicable visual quality level.
 * @returns {Record<string,string>} Stable key to German heading map.
 */
```

### parseSections

Art: `function`; Quellzeile: 46.

Parameterbindung aus AST: `parseSections(body)`.

```javascript
/**
 * Parse top-level H2 Markdown headings, excluding fenced code blocks.
 * @param {string} body - Markdown body without frontmatter.
 * @returns {Array<{title:string,content:string,start:number}>} Ordered sections including duplicate H2 headings.
 */
```

### validateSections

Art: `function`; Quellzeile: 65.

Parameterbindung aus AST: `validateSections(body, meta, level)`.

```javascript
/**
 * Validate canonical headings; optionally verify placeholders are gone.
 * @param {string} body - Markdown body.
 * @param {object} meta - Resource frontmatter.
 * @param {'structure'|'complete'} [level='structure'] - Validation strictness.
 * @returns {string[]} Diagnostic codes.
 */
```

### getSection

Art: `function`; Quellzeile: 81.

Parameterbindung aus AST: `getSection(body, meta, key)`.

```javascript
/**
 * Return exactly the named section of a resource.
 * @param {string} body - Markdown content without frontmatter.
 * @param {object} meta - Resource metadata.
 * @param {string} key - Stable section key.
 * @returns {string} Requested section only.
 */
```


## vendor/devkit-0.2.0/src/wiki/store.mjs

Quelle: [vendor/devkit-0.2.0/src/wiki/store.mjs](../vendor/devkit-0.2.0/src/wiki/store.mjs).

### listMarkdown

Art: `function`; Quellzeile: 5.

Parameterbindung aus AST: `listMarkdown(dir)`.

```javascript
/** Traverse only actual directories: symlinks never enter the wiki registry. @param {string} dir Root directory. @returns {string[]} Sorted Markdown file paths. */
```

### loadWiki

Art: `function`; Quellzeile: 12.

Parameterbindung aus AST: `loadWiki(root, level)`.

```javascript
/**
 * Load resources, their structured errors, and ID registry.
 * @param {string} root - Absolute or relative canonical wiki directory.
 * @param {'structure'|'complete'} [level] - Validation level.
 * @returns {{byId:Map<string,object>,errors:Array<{id:string,code:string,path?:string}>}} Validated registry.
 */
```

### getResource

Art: `function`; Quellzeile: 35.

Parameterbindung aus AST: `getResource(registry, id, section)`.

```javascript
/** Resolve a resource by ID, optionally one section. @param {Map<string,object>} registry Resources. @param {string} id Stable ID. @param {string} [section] Section key. @returns {object|string} Resource or section. */
```


## qualification/release/inventory.mjs

Quelle: [qualification/release/inventory.mjs](../qualification/release/inventory.mjs).

### createInventory

Art: `function`; Quellzeile: 33.

Parameterbindung aus AST: `createInventory(root, names)`.

```javascript
/**
 * Inventory exact bytes of an explicit, sorted set of workspace files.
 * This is integrity evidence only; it neither authenticates a person nor grants release.
 * Rejects traversal, Windows alternate streams, symlinks/junctions and missing files.
 * Reads files synchronously and never changes them. Large artifacts consume memory.
 * @param {string} root Existing workspace directory, resolved to its real path.
 * @param {string[]} names Nonempty relative paths using forward slashes; duplicates rejected.
 * @returns {object} Candidate inventory with SHA-256 and byte size for every file.
 * @throws {Error} On invalid paths, duplicates or unreadable files.
 */
```

### verifyInventory

Art: `function`; Quellzeile: 54.

Parameterbindung aus AST: `verifyInventory(root, bytes, expectedDigest)`.

```javascript
/**
 * Check inventory bytes against an independently retained digest and current files.
 * A matching hash proves byte integrity relative to that digest, never human identity,
 * test correctness, approval or permission. No commands from evidence are executed.
 * @param {string} root Workspace containing the inventoried files.
 * @param {Buffer} bytes Exact UTF-8 manifest bytes, including final newline if present.
 * @param {string} expectedDigest Lowercase SHA-256 retained separately by the reviewer.
 * @returns {object} INTEGRITY_VERIFIED result with file count and no normative approval.
 * @throws {Error} On digest mismatch, malformed inventory, changed or inaccessible files.
 */
```


## qualification/publication/publication.mjs

Quelle: [qualification/publication/publication.mjs](../qualification/publication/publication.mjs).

### publishSnapshot

Art: `function`; Quellzeile: 65.

Parameterbindung aus AST: `publishSnapshot(options)`.

```javascript
/**
 * Copy a signed, byte-bound inventory into a new publication directory.
 * Intended for a separately deployed trusted host, not direct agent authorization.
 * The host must authenticate the signer, protect policy/key mappings and storage,
 * and check required reviews/tests before permitting an external release signature.
 * Source commands are never executed. Candidate resource status is never changed.
 * Writes only a new child of an existing parent; never replaces a publication.
 * Writes receipt.json last as the completion marker. Failure can leave an incomplete
 * directory which consumers reject; no automatic deletion or OS durability promise.
 * @param {object} options Source, signed receipt, trusted policy and new target.
 * @param {string} options.sourceRoot Workspace containing inventoried files.
 * @param {Buffer} options.manifestBytes Exact previously reviewed inventory bytes.
 * @param {object} options.receipt Object with decision and base64 Ed25519 signature.
 * @param {object} options.policy Externally protected actor, keyId, resourceId, version,
 * manifestSha256 and publicKeyPem; never load it from the candidate itself.
 * @param {string} options.destination Nonexistent directory beneath an existing parent.
 * @returns {object} Cryptographically verified publication result from the consumer.
 * @throws {Error} On policy/signature/hash mismatch, links, existing target or I/O error.
 */
```

### verifyPublication

Art: `function`; Quellzeile: 104.

Parameterbindung aus AST: `verifyPublication(directory, policy)`.

```javascript
/**
 * Verify a completed publication before a generator consumes any payload files.
 * Checks the externally selected signer/resource/version/digest, signature and every
 * inventoried byte. It does not execute, install or generate an app. Extra payload
 * files are not authorized: consumers must use only returned file paths.
 * Caller must prevent concurrent mutation; these local checks are not an OS boundary.
 * @param {string} directory Publication directory containing manifest, receipt, payload.
 * @param {object} policy Protected expected actor, keyId, resourceId, version,
 * manifestSha256 and publicKeyPem supplied by the deployment host.
 * @returns {object} PUBLICATION_VERIFIED, bound subject and explicit payload file list.
 * This is a cryptographic result, not an assertion of externally authenticated identity.
 * @throws {Error} On absent completion marker, invalid signature, links or changed files.
 */
```


## qualification/publication/reference/trust.mjs

Quelle: [qualification/publication/reference/trust.mjs](../qualification/publication/reference/trust.mjs).

### canonicalJson

Art: `function`; Quellzeile: 7.

Parameterbindung aus AST: `canonicalJson(value)`.

```javascript
/**
 * Stable recursive JSON encoding for detached approval signatures.
 * @param {unknown} value Structured plan or approval payload.
 * @returns {string} Deterministic JSON representation.
 */
```

### verifyPlanSignature

Art: `function`; Quellzeile: 21.

Parameterbindung aus AST: `verifyPlanSignature(plan, signaturePath, trustedPublicKeyPath)`.

```javascript
/**
 * Verify an approved plan against a detached Ed25519 signature and a separately
 * provisioned public trust key. The private key MUST remain outside all agent
 * workspaces. Key ownership / human identity requires an external trust process.
 * @param {object} plan Approved plan JSON.
 * @param {string} signaturePath Detached signature base64 file.
 * @param {string} trustedPublicKeyPath Pinned PEM trust anchor.
 * @returns {boolean} Cryptographic verification result.
 */
```


## qualification/generator/generate.mjs

Quelle: [qualification/generator/generate.mjs](../qualification/generator/generate.mjs).

### generateProject

Art: `function`; Quellzeile: 44.

Parameterbindung aus AST: `generateProject({publicationDirectory, policy, destinationParent, name, dryRun = false})`.

```javascript
/**
 * Generate a standalone JavaScript Electron project from the one qualified template.
 * Verifies the signed publication and pinned template digest before any output write.
 * Copies only 18 explicitly selected source files, never build output or extra files.
 * Changes package/lock root names consistently; retains sample product name and UI.
 * Omits DevKit-specific check-stage/source-check helpers and writes standalone usage.
 * Creates a new child directory exclusively; never installs or executes dependencies.
 * Caller supplies externally protected policy and prevents concurrent store mutation.
 * Failure may leave incomplete output without generation.json; no automatic deletion.
 * @param {object} options Verified source and bounded project target configuration.
 * @param {string} options.publicationDirectory Completed signed publication directory.
 * @param {object} options.policy Independently protected publication verification policy.
 * @param {string} options.destinationParent Existing authorized output parent directory.
 * @param {string} options.name Lowercase npm/project name, 3-61 alphanumeric/hyphen characters.
 * @param {boolean} [options.dryRun=false] Verify and return output hashes without creating files.
 * @returns {object} Generated path and transformation evidence; not production approval.
 * @throws {Error} On invalid name, signature/digest mismatch, links, existing target or I/O.
 */
```

### generateDevelopmentProject

Art: `function`; Quellzeile: 66.

Parameterbindung aus AST: `generateDevelopmentProject({root, destinationParent, name, dryRun = false})`.

```javascript
/**
 * Generate a local development candidate from the exact qualified workspace snapshot.
 * Requires no signer and does not fabricate a publication or normative approval.
 * Verifies all 42 inventory files and the pinned manifest before using the shared
 * generator transformation. Output provenance explicitly identifies development use.
 * No install/start, overwrite or automatic cleanup occurs; preview never writes.
 * Caller authorizes the target parent and prevents concurrent source mutation.
 * @param {object} options Local source and target configuration.
 * @param {string} options.root DevKit workspace containing the qualified inventory.
 * @param {string} options.destinationParent Existing authorized output parent.
 * @param {string} options.name Lowercase npm name accepted by the shared generator.
 * @param {boolean} [options.dryRun=false] Return verified output plan without writing.
 * @returns {object} Generated candidate or preview with local-development provenance.
 * @throws {Error} On missing/changed evidence, invalid input, links, existing target or I/O.
 */
```


## qualification/generator/test-publication.mjs

Quelle: [qualification/generator/test-publication.mjs](../qualification/generator/test-publication.mjs).

### createTestPublication

Art: `function`; Quellzeile: 15.

Parameterbindung aus AST: `createTestPublication(root, destination)`.

```javascript
/**
 * Create an explicitly test-only publication of the real qualified inventory.
 * Ephemeral private key remains in memory; no production identity is asserted.
 * @param {string} root DevKit root containing the unchanged review inventory.
 * @param {string} destination New publication directory under an existing test parent.
 * @returns {object} Test-only public policy; caller must never install it as production trust.
 * @throws {Error} On missing/changed evidence, existing destination or copy failure.
 */
```


## qualification/electron/src/endpoints.js

Quelle: [qualification/electron/src/endpoints.js](../qualification/electron/src/endpoints.js).

### createEndpoints

Art: `function`; Quellzeile: 9.

Parameterbindung aus AST: `createEndpoints(changed)`.

```javascript
/**
 * Create qualification endpoints without changing the canonical IPC package.
 * @param {Function} changed Called with the validated text before returning the echo.
 * @returns {EndpointRegistry} Registry containing echo and a deliberate public-error route.
 * @throws {Error} When the canonical registry rejects a definition.
 * @example createEndpoints(text => console.log(text));
 */
```


## qualification/electron/src/main.js

Quelle: [qualification/electron/src/main.js](../qualification/electron/src/main.js).

Keine vom statischen ES-Exportinspektor erfassten öffentlichen Deklarationen. Siehe Quelldatei für Einstiegspunkt oder integrationsinterne Logik.


## qualification/electron/src/preload.js

Quelle: [qualification/electron/src/preload.js](../qualification/electron/src/preload.js).

Keine vom statischen ES-Exportinspektor erfassten öffentlichen Deklarationen. Siehe Quelldatei für Einstiegspunkt oder integrationsinterne Logik.


## qualification/electron/src/renderer-url.js

Quelle: [qualification/electron/src/renderer-url.js](../qualification/electron/src/renderer-url.js).

### isRendererDocument

Art: `function`; Quellzeile: 9.

Parameterbindung aus AST: `isRendererDocument(actual, expected)`.

```javascript
/**
 * Compare the renderer document while allowing only hash-router fragments to vary.
 * Origin, credentials, pathname and query must remain identical to the trusted URL.
 * @param {string|URL} actual Incoming renderer URL.
 * @param {string|URL} expected Exact application document URL.
 * @returns {boolean} Whether both URLs identify the same trusted document.
 * @example isRendererDocument('file:///app/index.html#/home','file:///app/index.html');
 */
```


## qualification/electron/src/renderer.jsx

Quelle: [qualification/electron/src/renderer.jsx](../qualification/electron/src/renderer.jsx).

Keine vom statischen ES-Exportinspektor erfassten öffentlichen Deklarationen. Siehe Quelldatei für Einstiegspunkt oder integrationsinterne Logik.


## scripts/model-download.mjs

Quelle: [scripts/model-download.mjs](../scripts/model-download.mjs).

### sha256

Art: `function`; Quellzeile: 5.

Parameterbindung aus AST: `sha256(file)`.

Kein zuordenbarer ausführlicher JSDoc-Vertrag im erfassten Knoten.

### retry

Art: `function`; Quellzeile: 11.

Parameterbindung aus AST: `retry(operation, {attempts = 8, retryDelayMs = 1000, log = console.log})`.

Kein zuordenbarer ausführlicher JSDoc-Vertrag im erfassten Knoten.

### downloadModel

Art: `function`; Quellzeile: 24.

Parameterbindung aus AST: `downloadModel({url, file, size, expected, chunk = 1024 * 1024,
  concurrency = 4, timeoutMs = 120000, attempts = 8, retryDelayMs = 1000, log = console.log})`.

Kein zuordenbarer ausführlicher JSDoc-Vertrag im erfassten Knoten.

Erschließungsdiagnosen:

- `JSDOC_SUMMARY_MISSING:scripts/model-download.mjs:sha256`
- `JSDOC_PARAM_MISSING:scripts/model-download.mjs:sha256:file`
- `JSDOC_RETURNS_MISSING:scripts/model-download.mjs:sha256`
- `JSDOC_SUMMARY_MISSING:scripts/model-download.mjs:retry`
- `JSDOC_PARAM_MISSING:scripts/model-download.mjs:retry:operation`
- `JSDOC_PARAM_MISSING:scripts/model-download.mjs:retry:{attempts = 8, retryDelayMs = 1000, log = console.log}`
- `JSDOC_RETURNS_MISSING:scripts/model-download.mjs:retry`
- `JSDOC_SUMMARY_MISSING:scripts/model-download.mjs:downloadModel`
- `JSDOC_PARAM_MISSING:scripts/model-download.mjs:downloadModel:{url, file, size, expected, chunk = 1024 * 1024,
  concurrency = 4, timeoutMs = 120000, attempts = 8, retryDelayMs = 1000, log = console.log}`
- `JSDOC_RETURNS_MISSING:scripts/model-download.mjs:downloadModel`


## references/kantoor/src/main/desktop.js

Quelle: [references/kantoor/src/main/desktop.js](../references/kantoor/src/main/desktop.js).

Keine vom statischen ES-Exportinspektor erfassten öffentlichen Deklarationen. Siehe Quelldatei für Einstiegspunkt oder integrationsinterne Logik.


## references/kantoor/src/preload.cjs

Quelle: [references/kantoor/src/preload.cjs](../references/kantoor/src/preload.cjs).

Keine vom statischen ES-Exportinspektor erfassten öffentlichen Deklarationen. Siehe Quelldatei für Einstiegspunkt oder integrationsinterne Logik.


## references/kantoor/src/renderer/ipc/client.js

Quelle: [references/kantoor/src/renderer/ipc/client.js](../references/kantoor/src/renderer/ipc/client.js).

### invoke

Art: `function`; Quellzeile: 30.

Parameterbindung aus AST: `invoke(route, payload)`.

Kein zuordenbarer ausführlicher JSDoc-Vertrag im erfassten Knoten.

Erschließungsdiagnosen:

- `JSDOC_SUMMARY_MISSING:references/kantoor/src/renderer/ipc/client.js:invoke`
- `JSDOC_PARAM_MISSING:references/kantoor/src/renderer/ipc/client.js:invoke:route`
- `JSDOC_PARAM_MISSING:references/kantoor/src/renderer/ipc/client.js:invoke:payload`
- `JSDOC_RETURNS_MISSING:references/kantoor/src/renderer/ipc/client.js:invoke`


## references/kantoor/src/renderer/state/WorkspaceProvider.jsx

Quelle: [references/kantoor/src/renderer/state/WorkspaceProvider.jsx](../references/kantoor/src/renderer/state/WorkspaceProvider.jsx).

### WorkspaceProvider

Art: `function`; Quellzeile: 6.

Parameterbindung aus AST: `WorkspaceProvider({ children })`.

Kein zuordenbarer ausführlicher JSDoc-Vertrag im erfassten Knoten.

Erschließungsdiagnosen:

- `JSDOC_SUMMARY_MISSING:references/kantoor/src/renderer/state/WorkspaceProvider.jsx:WorkspaceProvider`
- `JSDOC_PARAM_MISSING:references/kantoor/src/renderer/state/WorkspaceProvider.jsx:WorkspaceProvider:{ children }`
- `JSDOC_RETURNS_MISSING:references/kantoor/src/renderer/state/WorkspaceProvider.jsx:WorkspaceProvider`

## Erfassungsumfang

31 Quelldateien; 56 Export-/Member-Einträge; 17 Erschließungsdiagnosen.

