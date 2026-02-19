# Reporting & Allure Integration

This document lists concrete steps to produce and view test reports (Allure) for common test runners.

Prerequisites
- Java Runtime (JRE)
- Allure Commandline installed (`allure` in PATH) or CI that can generate reports from results folder

Core idea
- Tests emit XML/JSON results into `allure-results`.
- Run `allure generate` to convert results into an HTML site under `allure-report`.

Common setups

1) pytest (Python)

Install:

```powershell
pip install allure-pytest
```

Run tests and write results:

```powershell
pytest tests/ --alluredir=allure-results
```

Generate report:

```powershell
allure generate allure-results -o allure-report --clean
allure open allure-report
```

2) Playwright (JavaScript/TypeScript)

Install reporter (example):

```powershell
npm i -D allure-playwright @playwright/test
```

Configure `playwright.config.js` with the Allure reporter, then run:

```powershell
npx playwright test
# results will appear in allure-results (if configured)
allure generate allure-results -o allure-report --clean
allure open allure-report
```

3) Jest / Mocha (JS)

Use an Allure JS reporter (e.g., `jest-allure` or `allure-mocha`) and configure output directory to `allure-results`.

4) Cypress

Use a plugin such as `@shelex/allure-plugin` to emit results to `allure-results`, then generate the report as above.

CI recommendations
- Save `allure-results` as build artifacts so a post-job can generate and publish the HTML report.
- Alternatively, generate the HTML report in CI and upload the resulting `allure-report` folder as an artifact.

Example GitHub Actions snippet (conceptual):

```yaml
- name: Run tests
  run: npm test
- name: Upload Allure results
  uses: actions/upload-artifact@v3
  with:
    name: allure-results
    path: allure-results
- name: Generate Allure report
  if: always()
  run: |
    allure generate allure-results -o allure-report --clean
    tar -czf allure-report.tar.gz allure-report
  # then upload `allure-report.tar.gz` as artifact
```

Troubleshooting
- `allure generate` fails: ensure `allure-results` exists and contains result files.
- Missing steps for your runner: tell me which runner you use and I will add exact config and commands.
