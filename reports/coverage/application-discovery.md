# MET-R application discovery

**Environment:** Development (`https://dev.metr-phase2.met-r.io`)  
**Discovery date:** 2026-12-14 (Asia/Calcutta)  
**Method:** Playwright MCP, authenticated QA session; UI snapshots, browser network request list, and safe read-only page evaluation.

## Scope and approach

Discovery covered only DocMigration – DOCX to DITA and DocManager – Tree, Topics, Issues, Quality, Duplicates, and Reuse. Other application areas are excluded per instruction. The repository/branch used to inspect DocManager was `DocManager-DeDup-Testing` / `Migaret-dita-adi`; counts and file contents are environment data and should not be treated as immutable acceptance values.

No DOCX was uploaded and no conversion, edit, apply, dismiss, deduplicate, export, or bulk action was deliberately initiated. Entering some analysis routes automatically triggered server calls for validation, duplicate detection, quality scanning, or preview; those calls returned HTTP 200. This behavior was observed as part of normal page navigation. No destructive security test or active vulnerability scan was run.

## Authentication and navigation

Unauthenticated navigation to `/doc-manager` redirected to `/login`. The login page showed a required Email textbox and “Login to Met-R” button. Submitting the configured QA email redirected the browser to `/dashboard`. Global navigation exposed Dashboard, DocMigrate, and DocManager. Within the selected DocManager repository, the side navigation exposed Tree, Topics, Issues, Duplicates, Reuse, and Quality, plus additional out-of-scope areas.

The signed-in session appears to have a single observed user identity. No role matrix or second dedicated QA account was available for validating role or tenant isolation.

## Module discovery

### DocMigration – DOCX to DITA

- Route: `/doc-migration`; page heading “DocMigration”, description “Migrate documents efficiently”.
- Converter selector included `DocX-DITA`. The observed converter API (`GET /api-gateway/api/v1/organization/converters`) returned a list of formats, including DocX-DITA; only DocX-DITA is in scope.
- Upload area text states `.docx only` and maximum size `2GB`. The file input reported `accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"`, `multiple=false`, and `disabled=false`; it is visually hidden behind the upload area.
- Workflow labels observed: Upload Files, Pre-Flight Check, Transformation, Post-Flight Check, Enrichment, Process Completion.
- No actual workflow submission, validation outcome, status transition, generated DITA, download, or error case was observed. XML well-formedness, DITA schema/DTD compliance, content fidelity, and supported conversion rules remain unknown until controlled fixtures and expected results are agreed.
- One browser console error was recorded on route entry. It was not investigated or tied to a user-visible failure, so it is not classified as a defect.

### DocManager – Tree

- Repository landing page provides repository search, repository cards, and pagination (15 repositories; first view showed 1–4 of 15). A repository selection/load workflow was not used during this discovery.
- Previously observed direct route: `/doc-manager/{repository}/tree?branch={branch}`. The Tree screen provides tree search (`Search topics, maps, keys...`), All/Topics/Maps filters, Expand all, collapsible folders, and file/map selection with a detail pane. It initially displayed zero counts while loading; repository API `GET /api-gateway/api/v1/docmanager/repo/repositories/{repository}/contents?branch={branch}` returned HTTP 200 with root directory entries. Expanding folders triggered further contents GETs, also HTTP 200.
- Selecting an item can expose download and editing controls; the existing suite has already exercised download and cancelled the editor chooser. No file content was edited in discovery.
- Data varies by route and loading state. Empty tree, refresh behavior, stable parent-child assertions, and migration-produced hierarchy were not verified.

### DocManager – Topics

- Route: `/doc-manager/{repository}/topics?branch={branch}`. Search textbox plus Map, Concept, Task, and Reference filters were visible. The selected entry displays map/topic name, version, path, metadata fields, links/references, issue counts, reuse candidates, and Quick Insights links to Reuse, Quality, and Issues. “Edit Manually” and metadata “Edit” controls are present.
- `GET /api-gateway/api/v1/docmanager/repo/repositories/{repository}/topics?branch={branch}` and selected map metadata GET returned HTTP 200. Topic type selection and navigation were observed; matching correctness was not established.
- UI reported one invalid XML map skipped with a parser message. This is observed repository data, not a verified application defect.
- No sorting or pagination controls were seen during inspection. Metadata editing, XML authoring, and save workflows were not exercised.

### DocManager – Issues

- Route: `/doc-manager/{repository}/analysis?branch={branch}`. Summary categories: Schema Issues, Broken Links, Missing Metadata. “View All Issues” opens `view=list`.
- List offers category and severity filters, search, per-file “Show issues”, “Review and fix”, export, and pagination (10 rows per page; 476 files/48 pages in the observed data). Some bulk controls were disabled; “Bulk Fix with AI” was enabled and not clicked.
- Observed summary: 10,314 issues across 476 topics. List displayed 10,203 Issues. Categories displayed 3,517 schema, 113 broken-link, and 6,684 missing-metadata issues; severities displayed 3,628 errors, 470 warnings, and 6,216 info. The UI also triggered three validation POST requests (schema, broken link, missing metadata), each returning HTTP 200, then loaded issue group GETs with HTTP 200.
- The summary/list difference is unresolved. It may reflect view scope/filter semantics; treat as “Requires clarification”, not a defect. No sorting control was observed. No fix action was taken.

### DocManager – Quality

- Route: `/doc-manager/{repository}/quality?branch={branch}`. Category filters: All, Grammar, Language, Style, Terminology, Ontology, Content health; severity filters: Errors, Warnings, Info. Findings include explanatory text and actions Apply, Edit manually, and Dismiss with note. Bulk Dismiss and Export are present. A skipped-file notice was displayed.
- Observed summary: 1,742 findings across 333 topics; 631 errors, 801 warnings, 310 info. Category counts: Grammar 905, Language 409, Style 428, Terminology/Ontology/Content health 0. UI navigation triggered a quality scan POST, findings GET and a finding detail GET; all returned HTTP 200.
- One result displayed that the file had changed since the scan. No rescan or mutation was performed. No quality score or score formula was observed. Finding correctness, filters’ result accuracy, counts, and empty state remain unverified.

### DocManager – Duplicates

- Route: `/doc-manager/{repository}/duplicates?branch={branch}`. Sections for Duplicate Images and Duplicate Topics show files, groups, exact/near-duplicate summaries, and remaining counts. Deduplicate Image Groups and Deduplicate Topic Groups buttons are present and were not clicked.
- Observed data included 264 image files / 37 groups and 480 topic files / 64 groups. The route automatically issued a duplicate detection POST and analytics GET; both returned HTTP 200.
- Detection quality, member-level mapping, filters, similarity rules, empty state, and results against known test data are unverified.

### DocManager – Reuse

- Route: `/doc-manager/{repository}/reuse?branch={branch}`. Reusable Blocks summary includes groups, exact, near-duplicate, remaining, element type and topic type breakdowns. “Review elements” opens “Reusable Blocks — by element type” with Concepts, Tasks, References, Topics, Glossary filters and expandable element groups/previews. Review/mutation controls were not used.
- Observed summary: 810 groups (594 exact, 216 near-duplicate, 605 remaining). Review page reported type-specific groups and sample percentages/location counts. Route navigation triggered reuse preview POST, HTTP 200.
- Detection correctness, completeness, topic mapping, percentage formula, empty state, and cross-module consistency are unverified.

## API observations

Only calls observed through the application are candidate automation contracts; they are not yet treated as stable public APIs. Observed successful calls include:

- Authentication/session: `GET /api-gateway/api/v1/me` (HTTP 200); converter catalog GET (HTTP 200).
- Repository content and Topics/metadata GETs (HTTP 200).
- Issues validation POSTs and issue-group GETs (HTTP 200).
- Duplicates detection POST and analytics GET (HTTP 200).
- Quality scan POST, findings GET and finding detail GET (HTTP 200).
- Reuse preview POST (HTTP 200).

Some analysis endpoints use POST on ordinary page entry. Before repeatable automated tests are added, confirm with the application owner whether repeated validation/detection/scan/preview requests are safe, idempotent, and expected for dedicated test branches. Response bodies may contain repository/user data; reports must redact identities and secrets.

## Discovery risks and open questions

1. Provide an isolated repository/branch and confirm which account owns it; the selected branch data is populated and may be shared.
2. Confirm permission to submit controlled DOCX files and whether a conversion creates or commits files. Define cleanup and unique-run naming.
3. Provide accepted conversion expectations, a DITA version/schema/DTD or DITA-OT validation method, and expected mapping rules for headings, tables, images, links, lists, and special characters.
4. Clarify why Issues summary and list totals differ, and whether filters/counts are live, cached, or scoped differently.
5. Define Quality score and finding rules, duplicate/reuse similarity definitions and thresholds, and cross-module count expectations.
6. Provide dedicated role/tenant test identities and a permission matrix for authorized security assertions.
7. Confirm repeated auto-triggered analysis POSTs are approved for test execution.

## Plan for approval

1. Keep the existing Playwright config, fixtures, auth setup, page objects, utilities and working tests; extend them only where evidence shows a gap.
2. First add verified read-only smoke checks for module navigation, observed controls and selected safe API status/data consistency.
3. Add controlled DOCX fixtures and expected-result manifests after the repository, conversion and cleanup rules above are confirmed. Begin with upload validation and one simple positive conversion; expand to feature-specific and negative fixtures only after converter behavior is observed.
4. Add DocManager data assertions against the isolated branch and observed APIs. Keep write-capable buttons excluded until each action has explicit expected behavior and safe test data.
5. Add integration checks only when conversion output can be imported/analyzed repeatably without affecting shared data.
6. Add role/tenant security checks only with approved test identities and matrix; no vulnerability scanning or destructive tests are included.
7. Run tests and publish HTML/JSON reports, coverage, blocked/Not Implemented list, and verified findings with redacted evidence.

Framework changes and generated DOCX fixtures are pending your approval of this plan and the open test-data/side-effect questions.
