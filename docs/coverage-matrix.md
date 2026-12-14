# MET-R coverage matrix

Locators and checks are based on development-app discovery using Playwright MCP.

## Automation testing scope

| Module | Submodule | Automation scope | Scope status |
|---|---|---|---|
| DocMigration | DOCX to DITA | DOCX-only input, accepted MIME/extension, single-file selection, displayed size limit, conversion option, and processing feedback. Successful/rejected conversion assertions require approved dummy DOCX inputs and expected DITA outputs. | In scope |
| DocManager | Tree | Repository and branch selection, search, folder expand/collapse, locked-file marker, document selection/details, editor chooser cancel, and download. | In scope |
| DocManager | Topics | Topic/map entry view and observed tree search. Search results, filters, metadata and editing validations need stable expected test data. | In scope |
| DocManager | Issues | Issues entry view, category/count/filter/detail behavior after stable expected data is agreed. | In scope |
| DocManager | Quality | Quality entry view and observed finding details/filters. Rerunning analysis is gated because it may incur processing costs. | In scope |
| DocManager | Duplicates | Duplicate image/topic group views, statuses, filters and non-mutating review UI. Merge/dismiss actions require isolated disposable data and separate approval. | In scope |
| DocManager | Reuse | Reuse view, list/search/review and loading/empty/error states. No response-time defect is reported without an agreed service expectation. | In scope |
| Other modules | Hub, Coverage, Ask, CDP Pipelines, DocPublisher and undeveloped functionality | No automation in the current agreed module scope. Add after requirements and test data are approved. | Out of scope |

Shared authentication/session setup and API status checks support the modules above. Security checks require approved role data and dedicated accounts. Active security scans, load testing, destructive operations, and state-changing migration/review flows require their specific approval and isolated test data.

## Current implementation and execution

| Area | Implemented checks | Dependencies / current limits |
|---|---|---|
| Authentication | Required and malformed email validation; dedicated-account setup; logout. | SSO setup uses credentials from ignored `.env` and stores state in ignored `playwright/.auth/`. |
| DocMigration | Observed DOCX input constraints and conversion option. | No DOCX payload is submitted until approved samples are added to `test-data/docx/`. |
| DocManager Tree | Map selection, detail controls, editor chooser cancel, download, folder expand/collapse, and observed `/me` and repository API status checks. | Uses configured QA repository/branch. |
| DocManager Topics, Issues, Quality, Duplicates, Reuse | Module navigation and visible entry markers. | Deeper filtering/editing needs verified expected data and workflows. |
| Integration | Migration-to-DocManager placeholder. | Skipped until conversion submission, approved dummy DOCX, expected output, and isolated repository path are available. |
| Security | Role boundary and active-check placeholders. | Skipped until the approved role matrix, dedicated states, and any required separate scan approval are provided. |

## Discovery notes

- The selected repository branch contains one invalid XML map reported by the app as skipped. It is treated as test-data condition, not a verified application defect.
- Reuse showed a loading overlay for over five seconds during discovery; no response-time expectation was available.
- A browser console policy error appeared while opening DocMigration; no user-visible impact was confirmed.
- No dedicated folder create/rename/delete controls were found in the inspected tree.

See [the 80 proposed module scenarios and discovery classifications](module-wise-scenarios.md) for the test-by-test readiness review.
