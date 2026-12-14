# Application discovery and coverage matrix

## Discovery record

Discovery used Playwright MCP in an authenticated session against the development environment. Inspection was read-only: no files were uploaded, no conversions or scans were started, no bulk actions were used, and no document changes were applied. The QA branch/repository data is dynamic; counts below record the observed view and are not fixed acceptance values.

### Implemented UI observed

| Area | Confirmed controls and displayed data | Not verified / caveats |
|---|---|---|
| DocMigration – DOCX to DITA | `DocX-DITA` converter; `.docx` only; displayed 2 GB maximum; stages Upload Files, Pre-Flight Check, Transformation, Post-Flight Check, Enrichment, Process Completion. | No file uploaded or conversion submitted. Output, DITA validity, conversion result, restrictions enforcement, download, content integrity, and error behavior remain unverified. |
| DocManager – Tree | Repository/branch selection; expandable tree; search; All/Topics/Maps filters; expand all; map selection and detail pane. The inspected branch showed 9 maps after loading. | Tree showed 0 Topics in that selected branch view; Topics module separately listed topics. Do not assume the two views count the same entities. Empty state and post-migration hierarchy not verified. |
| DocManager – Topics | Map/Concept/Task/Reference type filters, search, selectable map/topic entries, metadata and link summaries. An invalid XML map was reported as skipped with a parse error. | No sorting or pagination seen. Topic content integrity and mapping rules not verified. Invalid map observation is dataset context, not a confirmed product defect. |
| DocManager – Issues | Category and severity filters, search, issue details, per-file issue expansion and pagination. Summary displayed 10,314 issues across 476 topics; list view displayed 10,203 Issues and 1–10 of 476 files. | Count difference is unexplained and may reflect different scopes; requires clarification before defect classification. Sorting not seen. No issue scan was initiated. |
| DocManager – Quality | Category/severity filters, affected-topic list, finding details and Apply/Edit/Dismiss controls. Summary displayed 1,742 findings across 333 topics. | No quality score observed. A finding indicated file changed since scan. We did not rescan or mutate. Score formula, finding correctness, count reconciliation and empty state remain unverified. |
| DocManager – Duplicates | Image and topic duplicate summaries with exact/near-duplicate group counts and remaining counts. | Deduplicate controls were not activated. Detection accuracy, similarity rules, filters and empty state remain unverified. |
| DocManager – Reuse | Reusable Blocks summary, Review elements view, element/topic-type filters, exact/near-duplicate counts, and sample similarity percentages/location counts. | Review/mutation controls were not activated. Detection correctness, complete topic mapping and empty state remain unverified. |

Other modules are excluded per the approved scope. Their implementation status was not independently assessed.

## Scenario coverage

Legend: **Observed** = UI/control confirmed; **Partial** = prerequisite/UI exists but behavior/result not exercised; **Unverified** = no evidence for the proposed behavior; **Requires clarification** = rule or displayed-count scope is ambiguous. No scenario is classified as a defect from discovery alone.

### DocMigration – DOCX to DITA (P0)

| IDs | Scenarios | Status |
|---|---|---|
| DMG-001–002 | Valid upload; conversion | Partial: uploader and converter confirmed, no upload/conversion run. |
| DMG-003–010, DMG-018–019 | DITA XML; heading hierarchy; paragraphs; tables; images; lists; links; special characters; source/output integrity | Unverified: requires controlled DOCX fixtures and agreed expected DITA. |
| DMG-011–015 | Unsupported type; empty/corrupt file; size boundary; duplicate names | Partial only for advertised `.docx` restriction and 2 GB limit; enforcement not tested. |
| DMG-016–017, DMG-020 | Status; download; conversion errors | Unverified: no conversion submitted. |

### DocManager – Tree (P0)

| IDs | Scenarios | Status |
|---|---|---|
| TREE-001–002, TREE-004–005 | Load; expand/collapse; nested nodes; selection | Observed in the inspected branch. |
| TREE-003, TREE-006, TREE-009 | Parent/child correctness; selected content; synchronization with Topics | Partial: views exist, deterministic content assertions not made. |
| TREE-007–008, TREE-010 | Empty state; refresh; hierarchy after migration | Unverified. |

### DocManager – Topics (P1)

| IDs | Scenarios | Status |
|---|---|---|
| TOP-001, TOP-003, TOP-005–007 | Listing; title display; type controls; search; filters | Observed at UI level; result accuracy not asserted. |
| TOP-002, TOP-004, TOP-008–010 | Count; content; sorting; pagination; empty state | Unverified (no sorting/pagination seen). |

### DocManager – Issues (P1)

| IDs | Scenarios | Status |
|---|---|---|
| ISS-001, ISS-003–004, ISS-006, ISS-008 | Listing; severities; descriptions/details; filters | Observed at UI level; expected values not asserted. |
| ISS-002 | Total count | Requires clarification: summary and list totals differ (10,314 vs 10,203). |
| ISS-005, ISS-007, ISS-009–010 | Topic mapping; sorting; zero state; known-data detection | Unverified. |

### DocManager – Quality (P1)

| IDs | Scenarios | Status |
|---|---|---|
| QLT-001, QLT-003–005, QLT-007–008 | Page, metrics/findings, counts, filters, topic links | Observed at UI level; correctness not established. |
| QLT-002, QLT-006, QLT-009–010 | Score; formula; empty state; data consistency | Unverified; no score or business formula observed. |

### DocManager – Duplicates (P1)

| IDs | Scenarios | Status |
|---|---|---|
| DUP-001–002, DUP-006 | Listing and displayed counts/group summaries | Observed; counts and member mappings not independently validated. |
| DUP-003–005, DUP-007–010 | Exact/partial detection; similarity; filters; unique content; empty state; consistency | Unverified; needs controlled known-content dataset. |

### DocManager – Reuse (P1)

| IDs | Scenarios | Status |
|---|---|---|
| REU-001–003, REU-006–008 | Page, listing, counts, displayed similarity percentages, filters/details | Observed at UI level; accuracy and full mapping not asserted. |
| REU-004–005, REU-009–010 | Detection, topic mapping, empty state, consistency | Unverified; needs controlled known-content dataset. |

## Execution readiness

The framework currently includes smoke/page-entry checks and scenario placeholders. Conversion fidelity and detection/scoring scenarios require approved dummy data plus expected outputs/business rules. Security role-isolation needs dedicated accounts and a role/tenant permission matrix. The observed issues count mismatch is pending clarification, not a reported defect. Test outcomes must be taken from the generated Playwright JSON/HTML reports after execution; discovery alone is not a test run.
