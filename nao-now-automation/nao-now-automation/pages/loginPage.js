import dotenv from 'dotenv';
import { expect } from '@playwright/test';

dotenv.config();

class LoginPage {
  constructor(page) {
    this.page = page;
  }

  async goto() {
    const baseUrl = process.env.NAO_NOW_BASE_URL || 'https://dashboard-dev.naonow.com/';
    await this.page.goto(baseUrl.replace(/\/$/, ''), { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('load');
  }

  async assertLandingPageLoaded() {
    await expect(this.page).toHaveURL(/\/(?:login|$)/, { timeout: 10000 });
    await expect(this.page.getByRole('link', { name: 'Sign in with email' })).toBeVisible({ timeout: 10000 });
  }

  async openEmailLogin() {
    await expect(this.page.getByRole('link', { name: 'Sign in with email' })).toBeVisible({ timeout: 5000 });
    await this.page.getByRole('link', { name: 'Sign in with email' }).click();
    await this.page.waitForLoadState('load');
  }

  async assertOnEmailLoginPage() {
    await expect(this.page).toHaveURL(/email-login/, { timeout: 10000 });
    await expect(this.page.getByLabel('Your Email')).toBeVisible({ timeout: 5000 });
    await expect(this.page.getByLabel('Password')).toBeVisible({ timeout: 5000 });
    await expect(this.page.getByRole('button', { name: 'Sign In' })).toBeVisible({ timeout: 5000 });
  }

  async loginWithEmail(email, password) {
    await this.page.getByLabel('Your Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await expect(this.page.getByRole('button', { name: 'Sign In' })).toBeEnabled({ timeout: 3000 });
    await this.page.getByRole('button', { name: 'Sign In' }).click();
    await this.page.waitForLoadState('load');
  }

  async assertStudentSelectionPage() {
    await expect(this.page).toHaveURL(/select-profile/, { timeout: 10000 });
    await expect(this.page.getByRole('heading', { name: 'Select a Student' })).toBeVisible({ timeout: 5000 });
  }

  async selectStudentByName(name) {
    await this.assertStudentSelectionPage();
    await expect(this.page.getByText(name, { exact: true })).toBeVisible({ timeout: 5000 });
    await this.page.getByText(name, { exact: true }).click();
    await this.page.waitForLoadState('load');
  }
}

export default LoginPage;