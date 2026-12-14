# Module-wise test coverage plan

**Status:** Proposed cases based on Playwright MCP discovery. “Observed” means UI/API support was seen; assertions and expected business outcomes are not yet proven unless stated. Planned cases must not be reported as passing before execution. Severity: Blocker/Critical/Major/Minor. Priority: P0–P3.

## DocMigration – DOCX to DITA

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| DMG-001 | Upload valid DOCX (positive) | Major | P0 | DOCX uploader observed; controlled fixture required. |
| DMG-002 | Start supported DOCX-to-DITA conversion (functional) | Critical | P0 | Converter observed; submit/status path not inspected. |
| DMG-003 | Validate output XML well-formedness and DITA root/doctype (data integrity) | Critical | P0 | Output not observed; DITA rules/schema needed. |
| DMG-004 | Preserve heading levels and nested hierarchy (data integrity) | Major | P0 | Fixture and expected mapping required. |
| DMG-005 | Preserve paragraphs/text order (data integrity) | Major | P0 | Expected output required. |
| DMG-006 | Convert tables and cell content (functional/data integrity) | Major | P1 | Supported mapping unknown. |
| DMG-007 | Convert images and references/alt text (functional) | Major | P1 | Asset behavior unknown. |
| DMG-008 | Convert ordered and unordered lists (functional) | Major | P1 | Mapping rules unknown. |
| DMG-009 | Preserve hyperlink targets and link text (data integrity) | Major | P1 | Mapping rules unknown. |
| DMG-010 | Preserve Unicode and XML-special characters (boundary/data integrity) | Major | P1 | Expected escaping rules required. |
| DMG-011 | Reject unsupported extension/MIME (negative) | Major | P1 | UI advertises DOCX-only; rejection behavior untested. |
| DMG-012 | Handle zero-byte/empty DOCX (negative/boundary) | Major | P1 | Fixture and expected message required. |
| DMG-013 | Handle corrupt or malformed DOCX package (negative) | Major | P1 | Safe fixture and expected outcome required. |
| DMG-014 | Enforce upload size at the maximum and just above (boundary) | Major | P1 | UI says 2 GB; huge boundary fixtures unsuitable without server-approved limit. |
| DMG-015 | Handle same-name uploads in separate/repeated runs (edge) | Minor | P2 | Collision/overwrite behavior unknown. |
| DMG-016 | Verify progress/status transitions and terminal state (functional) | Major | P0 | Status workflow not run. |
| DMG-017 | Download generated DITA and verify filename/content (functional) | Major | P1 | No output produced. |
| DMG-018 | Compare source text/assets with DITA output manifest (data integrity) | Critical | P0 | Approved expected manifest required. |
| DMG-019 | Create expected topic/map structure from multi-heading source (business logic) | Major | P1 | Topicization rules unknown. |
| DMG-020 | Surface conversion errors and allow safe retry (negative/edge) | Major | P1 | Error/retry workflow unknown. |

## DocManager – Tree

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| TREE-001 | Load repository tree and reconcile visible root with contents API (positive/API) | Major | P0 | Root contents API 200 observed. |
| TREE-002 | Expand/collapse folders without losing selection (functional/edge) | Minor | P1 | Expand controls observed. |
| TREE-003 | Assert parent-child hierarchy against API paths (data integrity) | Major | P0 | Controlled branch mapping required. |
| TREE-004 | Expand nested folders and load child contents (boundary/API) | Major | P1 | Nested contents GETs 200 observed. |
| TREE-005 | Select map/topic and update detail panel (positive) | Major | P0 | Selection/detail UI observed. |
| TREE-006 | Reconcile selected item metadata/content with API (data integrity/API) | Major | P1 | Metadata GET observed; fixture needed. |
| TREE-007 | Show valid empty repository/search state (negative/edge) | Minor | P2 | Empty-state fixture unavailable. |
| TREE-008 | Refresh/reload preserves branch and tree selection (edge) | Minor | P2 | Refresh control not confirmed. |
| TREE-009 | Search and All/Topics/Maps filters return matching nodes (functional) | Major | P1 | Controls observed; result assertions needed. |
| TREE-010 | Verify converted content hierarchy after migration (integration) | Critical | P0 | Requires controlled migration output and isolated target. |

## DocManager – Topics

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| TOP-001 | List map/topic records and reconcile with Topics API (positive/API) | Major | P0 | Topics API 200 observed. |
| TOP-002 | Reconcile topic count with defined API/UI scope (data integrity) | Major | P1 | Count semantics not agreed. |
| TOP-003 | Show selected title, path and version (functional) | Minor | P1 | Fields observed. |
| TOP-004 | Compare displayed metadata/content with source/API (data integrity) | Major | P1 | Known file manifest required. |
| TOP-005 | Verify Map/Concept/Task/Reference filters (functional) | Major | P1 | Filters observed. |
| TOP-006 | Search exact, partial, case and no-match terms (positive/negative/boundary) | Minor | P1 | Search observed; behavior needs assertions. |
| TOP-007 | Handle invalid XML map with stable skipped-file error (negative) | Major | P1 | Skip notice observed; expected handling needs owner confirmation. |
| TOP-008 | Confirm metadata and link summaries against APIs (data integrity/API) | Major | P1 | Metadata API observed; link endpoint/rules need mapping. |
| TOP-009 | Validate long lists, scrolling/pagination if implemented (boundary) | Minor | P2 | Pagination not observed. |
| TOP-010 | Validate empty topic/filter result state (negative/edge) | Minor | P2 | Isolated data/search needed. |

## DocManager – Issues

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| ISS-001 | Load issue categories and reconcile API groups (positive/API) | Major | P0 | Validation/group endpoints returned 200. |
| ISS-002 | Reconcile summary, category and list totals by scope (data integrity) | Major | P0 | UI showed 10,314 vs 10,203; clarification required. |
| ISS-003 | Verify severity categories/counts against API (functional/data integrity) | Major | P1 | Severity filters/counts observed. |
| ISS-004 | Show issue descriptions and details for selected record (functional) | Minor | P1 | Details expandable. |
| ISS-005 | Map issue records to correct file/topic (data integrity) | Major | P1 | Known fixture needed. |
| ISS-006 | Combine category, severity and search filters (functional/edge) | Major | P1 | Controls observed; combination semantics not confirmed. |
| ISS-007 | Traverse pagination boundaries and preserve filters (boundary) | Minor | P1 | 48 pages observed. |
| ISS-008 | Verify per-file expand/collapse details and counts (functional/API) | Minor | P1 | “Show issues” observed. |
| ISS-009 | Verify zero-issue and no-match states (negative) | Minor | P2 | Clean branch/filter needed. |
| ISS-010 | Detect known schema/link/metadata defects in controlled DITA (business logic) | Major | P0 | Controlled DITA plus rules required. |

## DocManager – Quality

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| QLT-001 | Load quality findings for selected repository/branch (positive) | Major | P0 | Findings UI and endpoint observed. |
| QLT-002 | Reconcile displayed totals/severity with findings API (data integrity/API) | Major | P0 | Counts observed; API response comparison not performed. |
| QLT-003 | Verify category and severity filters, including combined filters (functional) | Major | P1 | Filters observed. |
| QLT-004 | Map finding to source topic and exact text span (data integrity) | Major | P1 | Fixture needed. |
| QLT-005 | Validate finding statuses open/applied/dismissed and stale-file response (business logic) | Major | P1 | Status/actions and stale message observed; mutations excluded pending approval. |
| QLT-006 | Validate quality score only if product exposes defined score/formula (business logic) | Minor | P2 | No score/formula observed; currently out of automated assertions. |
| QLT-007 | Verify scan skipped-file/error reporting (negative) | Major | P1 | One skipped-file notice observed. |
| QLT-008 | Verify zero-findings state (negative/edge) | Minor | P2 | Clean branch required. |
| QLT-009 | Verify repeat scan behavior and data stability (edge/API) | Major | P1 | Page auto-triggers scan POST; owner confirmation required. |
| QLT-010 | Validate apply/edit/dismiss results and undo only on isolated fixture (functional/business logic) | Major | P1 | Write-capable controls; defer until explicit test-data/side-effect approval. |

## DocManager – Duplicates

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| DUP-001 | Load image duplicate groups and reconcile analytics API (positive/API) | Major | P0 | Detection and analytics 200 observed. |
| DUP-002 | Load topic duplicate groups and reconcile counts (data integrity) | Major | P0 | Summary counts observed. |
| DUP-003 | Detect exact duplicate fixture pair (business logic) | Major | P1 | Controlled duplicate pair and expected rule needed. |
| DUP-004 | Detect near-duplicate pair at known threshold (business logic/boundary) | Major | P1 | Threshold/rule not exposed. |
| DUP-005 | Validate similarity percentage and exact/near classification (data integrity) | Major | P1 | Definitions required. |
| DUP-006 | Validate each group’s file/topic membership (data integrity) | Major | P1 | Known dataset required. |
| DUP-007 | Verify filters and group expansion if implemented (functional) | Minor | P2 | No filters observed on summary. |
| DUP-008 | Ensure unique control content is not flagged (negative) | Major | P1 | Unique fixture required. |
| DUP-009 | Verify no-duplicate state (negative/edge) | Minor | P2 | Clean fixture required. |
| DUP-010 | Verify detection is repeatable and safe on approved branch (edge/API) | Major | P1 | Route auto-runs detection POST; owner confirmation required. |

## DocManager – Reuse

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| REU-001 | Load reusable-block summary and reconcile response (positive/API) | Major | P0 | Preview POST returned 200; summary observed. |
| REU-002 | List reusable elements by supported topic type (functional) | Major | P1 | Review page and filters observed. |
| REU-003 | Reconcile group/exact/near/remaining counts (data integrity) | Major | P1 | Counts observed; formula needs definition. |
| REU-004 | Detect a known repeated content block (business logic) | Major | P1 | Controlled DITA required. |
| REU-005 | Map reusable item to all correct topics/locations (data integrity) | Major | P1 | Known fixture required. |
| REU-006 | Verify similarity percentage and exact/near rule (boundary/business logic) | Major | P1 | Threshold semantics unknown. |
| REU-007 | Filter by concept/task/reference/topic/glossary (functional) | Minor | P1 | Filters observed. |
| REU-008 | Expand element group and verify preview/location details (functional) | Minor | P1 | Preview controls observed. |
| REU-009 | Verify zero-reuse state (negative/edge) | Minor | P2 | Clean fixture required. |
| REU-010 | Verify repeated preview is stable and safe (edge/API) | Minor | P2 | Route auto-issues preview POST; owner confirmation required. |

## Cross-module, authentication and authorized security

| Test ID | Scenario and type | Severity | Priority | Discovery/readiness |
|---|---|---:|---:|---|
| INT-001 | Convert known DOCX and verify resulting maps/topics appear in Tree and Topics | Critical | P0 | Conversion output and isolated destination required. |
| INT-002 | Reconcile Issues and Quality findings for the same known source | Major | P1 | Common data and rule definitions required. |
| INT-003 | Reconcile duplicate and reuse detections for known repeated/unique content | Major | P1 | Known data and classification rules required. |
| INT-004 | Verify source/output counts and content integrity across all applicable modules | Critical | P0 | Cross-module expected manifest required. |
| AUTH-001 | Unauthenticated route redirects to login; login validation does not leak session | Major | P1 | Login route observed; basic input tests exist. |
| SEC-001 | Authorized role can access only its permitted repo/branch and actions | Critical | P0 | Permission matrix and paired role accounts required. |
| SEC-002 | Tenant/user isolation for repository, file, API and analysis routes | Critical | P0 | Dedicated tenant accounts and approved dummy data required. |
| SEC-003 | Reject invalid file types and malformed DOCX without execution or data exposure | Critical | P1 | Safe fixtures and expected handling required. |
| SEC-004 | Validate session expiry/logout and protected API behavior | Major | P1 | Logout test exists; API expiry behavior needs dedicated validation. |
| SEC-005 | Check UI/API errors and reports for secrets or sensitive content exposure | Major | P1 | Redacted evidence handling required; no broad scanning. |

## Excluded / conditional cases

- Sorting and pagination in Topics, filtering/pagination in Duplicates, and a Quality score are not observed; add only if discovery later confirms those controls and rules.
- Actions that modify source files or analysis state (upload, convert, apply, dismiss, edit, deduplicate, bulk actions) require an isolated approved QA branch and defined cleanup/expected outcomes before execution.
- Active vulnerability scans, destructive tests and load tests are excluded absent separate approval.
- Other application modules remain out of scope.
