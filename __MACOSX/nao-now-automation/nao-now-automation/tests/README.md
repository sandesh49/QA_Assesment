# tests

This folder contains the project's automated tests.

Suggested structure:
- `tests/` — test modules grouped by feature or page.
- `tests/fixtures/` — test fixtures and setup/teardown logic.
- `tests/data/` — test data and sample payloads.

Running tests (examples):

- pytest (Python):

```powershell
pytest tests/ -q --alluredir=allure-results
```

- npm / JS runner (example):

```powershell
npm run test -- tests/my_test.spec.js
```

Generate Allure results by configuring the test runner to write to `allure-results`.

Tips:
- Use fixtures for reusable setup.
- Keep tests focused and independent.
- Tag or mark integration/slow tests and exclude them from quick CI runs.
