import { test } from '@playwright/test';
import LoginPage from '../pages/loginPage.js';
import PhoneVerificationPage from '../pages/phoneVerificationPage.js';
import DashboardPage from '../pages/dashboardPage.js';
import { STUDENT_EMAIL, STUDENT_PASSWORD } from '../utils/credentials.js';
import { handlePhoneVerificationIfPresent } from '../utils/flowHelpers.js';

test.describe('NAO NOW Login @login', () => {

  test('Login page - full flow @login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const phoneVerificationPage = new PhoneVerificationPage(page);
    const dashboardPage = new DashboardPage(page);

    await test.step('Landing page loads', async () => {
      await loginPage.goto();
      await loginPage.assertLandingPageLoaded();
    });

    await test.step('Email login form', async () => {
      await loginPage.openEmailLogin();
      await loginPage.assertOnEmailLoginPage();
    });

    await test.step('Submit credentials', async () => {
      await loginPage.loginWithEmail(STUDENT_EMAIL, STUDENT_PASSWORD);
    });

    await test.step('Select student', async () => {
      await loginPage.selectStudentByName('student5');
      await page.waitForLoadState('load');
      await page.waitForTimeout(500);
    });

    await test.step('Handle phone verification if present', async () => {
      await handlePhoneVerificationIfPresent(page, phoneVerificationPage);
    });

    await test.step('Dashboard loads', async () => {
      await dashboardPage.assertOnDashboardForStudent('student5');
    });
  });

});
