import { expect } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

class PhoneVerificationPage {
  constructor(page) {
    this.page = page;
  }

  async assertOnPhoneVerificationPage() {
    const phoneLabel = this.page.getByLabel(/phone/i);
    if (await phoneLabel.count()) {
      await expect(phoneLabel.first()).toBeVisible({ timeout: 5000 });
      return;
    }
    const anyInput = this.page.locator('input');
    if (await anyInput.count()) {
      await expect(anyInput.first()).toBeVisible({ timeout: 5000 });
      return;
    }
    throw new Error('Phone verification UI not found');
  }

  async fillPhoneFromEnv() {
    const phone = process.env.NAO_PHONE;
    if (!phone) return;
    const phoneInput = this.page.getByLabel(/phone/i).first();
    if (await phoneInput.count()) {
      await phoneInput.fill(phone);
    } else {
      const firstInput = this.page.locator('input').first();
      if (await firstInput.count()) await firstInput.fill(phone);
    }
    const sendBtn = this.page.getByRole('button', { name: /send code|send|verify phone|continue|next/i });
    if (await sendBtn.count()) await sendBtn.first().click();
  }

  async enterCodeFromEnv() {
    const code = process.env.NAO_VERIFICATION_CODE;
    if (!code) return;
    const codeInput = this.page.getByLabel(/code|verification|otp/i).first();
    if (await codeInput.count()) {
      await codeInput.fill(code);
    } else {
      const inputs = this.page.locator('input');
      const n = await inputs.count();
      for (let i = 0; i < n; i++) {
        const inp = inputs.nth(i);
        try {
          await inp.fill(code);
          break;
        } catch (e) {
          // ignore
        }
      }
    }
    const verifyBtn = this.page.getByRole('button', { name: /verify|confirm|submit|done|continue/i });
    if (await verifyBtn.count()) await verifyBtn.first().click();
  }

  async goToDashboardViaHome() {
    await expect(this.page.getByRole('link', { name: 'NAONOW' })).toBeVisible({ timeout: 5000 });
    await this.page.getByRole('link', { name: 'NAONOW' }).click();
    await this.page.waitForLoadState('load');
  }
}

export default PhoneVerificationPage;


