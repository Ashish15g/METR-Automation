# METR-Automation

- Use module-organized page objects in `pages/DocMigration/` and `pages/DocManager/`, with shared behavior in `pages/BasePage.ts`.
- Keep specs in the matching module directory under `tests/`; authentication bootstrapping belongs in `tests/setup/`.
- Add test data under the matching `test-data/` subdirectory. Do not fabricate application elements, conversion outputs, or expected results.
- Use the shared page fixture in `fixtures/page.fixture.ts` and shared logging behavior in `fixtures/base.fixture.ts`.
- Keep credentials in the ignored `.env` file. Use `.env.example` as the template.
- Add application-specific URLs, selectors, and test data only after inspecting the target app with Playwright MCP.

## Allure reporting standards

- Keep automation in scope to DocMigration – DOCX to DITA and DocManager – Tree, Topics, Issues, Quality, Duplicates, and Reuse. Exclude all other application modules.
- Give every new test a unique ID in its title and add a matching entry in `test-data/allure-test-cases.json`. Include module/story, business-impact severity, priority, tags, preconditions, description, and expected result.
- Use the shared `AllureHelper` through the Playwright page fixture. Add meaningful `test.step()` blocks around navigation, actions, and assertions; preserve existing assertions.
- Attach only sanitized, approved QA data. Never attach passwords, tokens, cookies, authorization headers, real user emails, confidential source documents, or unrestricted API bodies. Use helper methods for JSON, logs, expected/actual results, and conversion validation.
- Failure evidence is collected by `fixtures/base.fixture.ts`; keep masked screenshots, sanitized browser logs, trace/video retention, and execution context associated with the failing test. Do not duplicate Playwright trace or video attachments.
- Treat Allure categories as triage hints. Do not label an assertion failure as a confirmed application defect without reproducible verification. Record verified defects separately under `reports/bugs/`.
- Run module suites through the Allure runner (`npm run test:<module>`) to isolate fresh results and preserve history per profile. Raw result cleanup must never remove history, maintained QA documents, fixtures, or source files.
- Confirm dedicated QA data and safe repeat behavior before tests trigger conversion, analysis, file edits, fixes, deduplication, or other write-capable operations. Active security scans, destructive tests, and load tests require separate approval.
