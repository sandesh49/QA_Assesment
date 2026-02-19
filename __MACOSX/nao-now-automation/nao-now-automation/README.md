# nao-now-automation

Automation test project — contains UI/page objects, tests, utilities and an Allure report output folder.

## Overview

This repository holds automation code and test artifacts. Folder overview:
- `allure-report/` — generated Allure HTML report output and plugin folders.
- `pages/` — page object models (POMs) and UI helpers.
- `tests/` — test suites and test data.
- `utils/` — helper libraries, fixtures, and shared utilities.

## Goals

- Provide runnable tests and readable reports locally and in CI.
- Keep page objects and utilities modular for reuse.

## Prerequisites

- Git
- Node.js (recommended LTS) and npm/yarn — if the project uses JS test runner.
- Python 3.8+ and pip — if the project uses pytest.
- Java Runtime (JRE) — required by Allure Commandline to generate the HTML report.
- Allure Commandline — optional but recommended for viewing/generating reports.

Windows install hints:

- Install Allure via Chocolatey: `choco install allure.commandline` (Admin) or via Scoop: `scoop install allure`.

If this repository uses a specific runner (Playwright/Cypress/WebdriverIO/Jest/pytest), follow the runner-specific sections below.

## Install dependencies (examples)

Node (if applicable):

```powershell
npm install
# or
yarn install
```

Python (if applicable):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

If no `package.json` or `requirements.txt` exists, install the runtime and test runner you plan to use.

## Running tests (examples)

Generic examples — pick the one matching your stack:

- npm script (Node):

```powershell
npm test
# or a specific script
npm run test:ui
```

- Playwright (example):

```powershell
npx playwright test
```

- pytest (Python):

```powershell
pytest tests/ -q
```

## Generating and viewing Allure reports

After running tests, ensure the test runner produces an Allure results directory (commonly `allure-results`).

Generate the report (example):

```powershell
allure generate allure-results -o allure-report --clean
allure open -p 0 allure-report
```

Or serve directly (if using Python's `allure-pytest` or similar):

```powershell
allure serve allure-results
```

If `allure` command is not found, install the Allure CLI as noted in Prerequisites.

## Reporting (detailed)

This project supports generating HTML test reports using Allure. Below are common integration points and commands — pick the runner you use.

- Produce results directory: configure your test runner to write results to `allure-results` (this is the folder Allure reads).
- Generate and open report locally:

```powershell
allure generate allure-results -o allure-report --clean
allure open allure-report
# or
allure serve allure-results
```

- Typical runner integrations:
	- `pytest`: install `allure-pytest` and run `pytest --alluredir=allure-results`.
	- Playwright (JS): use `allure-playwright` or configure a reporter to write to `allure-results` and run `npx playwright test`.
	- Jest / Mocha (JS): use `allure-js` reporter plugins and point output to `allure-results`.
	- Cypress: use `cypress-mochawesome-reporter` or `@shelex/allure-plugin` to emit results.

- If you don't want to install Allure CLI, you can store the `allure-results` folder as CI artifacts and generate the HTML report in a follow-up job or locally.

- Windows tips:

```powershell
# Install Allure CLI with Chocolatey (Admin):
choco install allure.commandline
# Or with Scoop:
scoop install allure
```

If you prefer another reporter (e.g., Mochawesome, HTML reporters), configure your runner to produce that format and replace the generate/open steps above with the reporter's commands.

## Folder READMEs

See the folders for more context and usage:
- `pages/` — page objects and examples.
- `tests/` — how tests are organized and run.
- `utils/` — helper modules and fixtures.
- `allure-report/` — generated reports and plugin notes.

## CI Suggestions

- Cache dependencies (npm/yarn, pip) and the browser binaries (if used).
- Install Allure CLI on CI or produce report artifacts and generate the report in a post-job step.

## Need help?

If you want, I can:
- detect the project's stack and adapt run commands,
- add a `package.json` or `requirements.txt` template,
- wire up an example GitHub Actions workflow to run tests and publish an Allure report.

---
Generated on request. Adjust commands to match your test runner and CI.

## Assessment (Senior QA engineer)

Purpose: this repository is a Senior QA engineer assessment. The automation demonstrates test design, reliability, and reporting.

What's included:
- Representative UI end-to-end tests and feature flows located under `tests/`.
- Page Object Models and UI helpers under `pages/`.
- Shared utilities and fixtures under `utils/`.
- Test reporting configured to emit Allure results into `allure-results` and generate HTML under `allure-report`.

How to run for evaluation:
- Quick smoke: run the small/focused subset of tests (example):

```powershell
# Run a smoke file or marker (adjust to your runner)
pytest tests/ -q -k smoke --alluredir=allure-results
# or for JS
npx playwright test tests/smoke
```

- Full suite:

```powershell
pytest tests/ --alluredir=allure-results
allure generate allure-results -o allure-report --clean
allure open allure-report
```

What the assessor should look for:
- **Readability:** clear test names, small focused tests, and descriptive assertions.
- **Design:** proper Page Object Model separation, single-responsibility methods in `pages/`.
- **Reusability:** shared fixtures and helpers in `utils/` to avoid duplication.
- **Robustness:** stable waits, retries, and explicit failure handling to reduce flakiness.
- **Data management:** parameterized/data-driven tests and clear test data location.
- **Reporting:** Allure results include steps, attachments (screenshots, logs), and clear status for failed tests.
- **CI readiness:** scripts or workflow snippets demonstrating how the suite runs in CI and publishes artifacts.

Notes for the candidate:
- Describe assumptions you made while writing tests in the repository README or a separate doc.
- Point out known flaky tests and mitigations you applied.
- If a runner-specific config is missing, add a minimal `package.json` / `requirements.txt` and a sample config so the assessor can run tests easily.

