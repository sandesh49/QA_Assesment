# allure-report

This folder contains generated Allure HTML report output and plugin folders.

If you run tests with an Allure reporter and write results to `allure-results`, you can generate the HTML report into this folder.

To generate the report locally:

```powershell
allure generate allure-results -o allure-report --clean
allure open allure-report
```

If your CI publishes artifacts, upload the entire `allure-report` folder as the job artifact so it can be downloaded and viewed.

Plugin folders (if present) contain custom behaviors for the report UI.
