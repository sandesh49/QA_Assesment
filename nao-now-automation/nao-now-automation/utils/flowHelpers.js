/**
 * Dynamic flow helpers for handling variable UI states (phone verification, modals, etc.)
 */

/**
 * Check if we're on phone verification page (URL or UI)
 */
export async function isOnPhoneVerification(page) {
  const url = page.url();
  if (/require-phone-verification/.test(url)) return true;
  const phoneLabelCount = await page.getByLabel(/phone/i).count();
  return phoneLabelCount > 0;
}

/**
 * Handle phone verification dynamically when present. Uses env vars NAO_PHONE, NAO_VERIFICATION_CODE.
 * When not on verification, waits for dashboard navigation to complete.
 */
export async function handlePhoneVerificationIfPresent(page, phoneVerificationPage) {
  const onVerification = await isOnPhoneVerification(page);
  if (!onVerification) {
    await page.waitForURL(/student\/\d+\//, { timeout: 10000 }).catch(() => {});
    await page.waitForLoadState('load');
    return false;
  }

  await phoneVerificationPage.assertOnPhoneVerificationPage();
  await phoneVerificationPage.fillPhoneFromEnv();
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);
  await phoneVerificationPage.enterCodeFromEnv();
  await page.waitForTimeout(500);
  await phoneVerificationPage.goToDashboardViaHome();
  await page.waitForLoadState('load');
  return true;
}

/**
 * Wait for element to be visible with timeout
 */
export async function waitForVisible(page, locator, options = {}) {
  const { timeout = 10000 } = options;
  await locator.waitFor({ state: 'visible', timeout });
}

/**
 * Handle "Schedule a lesson" modal - click "Book by Time" to proceed to calendar
 */
export async function handleScheduleModalIfPresent(page) {
  const scheduleDialog = page.getByRole('dialog', { name: /Schedule a lesson/i });
  if ((await scheduleDialog.count()) === 0) return false;
  try {
    await expect(scheduleDialog).toBeVisible({ timeout: 3000 });
    const bookByTimeBtn = scheduleDialog.getByRole('button', { name: /Book by Time/i })
      .or(page.getByRole('button', { name: /Book by Time/i }));
    if ((await bookByTimeBtn.count()) > 0) {
      await bookByTimeBtn.first().click();
      await page.waitForTimeout(1500);
      return true;
    }
  } catch (e) {
    // ignore
  }
  return false;
}

/**
 * Close any open modal dialogs / popups - retries until no dialogs remain
 */
export async function closeModalsIfPresent(page) {
  const closeSelectors = [
    'div[role="dialog"] button[aria-label="Close"]',
    'div[role="dialog"] button:has-text("×")',
    'div[role="dialog"] button:has-text("Close")',
    '[role="dialog"] button:has-text("×")',
    '[role="dialog"] > button:first-child',
    '[data-state="open"] button[aria-label="Close"]',
    'button[aria-label="Close"]',
    '[class*="modal"] button:has-text("×")',
    '[class*="modal"] button[aria-label="Close"]'
  ];
  for (let attempt = 0; attempt < 3; attempt++) {
    let closed = false;
    for (const selector of closeSelectors) {
      try {
        const btn = page.locator(selector);
        if ((await btn.count()) > 0 && (await btn.first().isVisible())) {
          await btn.first().click({ timeout: 2000 });
          await page.waitForTimeout(500);
          closed = true;
          break;
        }
      } catch (e) {
        // try next selector
      }
    }
    if (!closed) break;
  }
  try {
    await page.waitForFunction(
      () => document.querySelectorAll('div[role="dialog"][data-state="open"]').length === 0,
      { timeout: 3000 }
    );
  } catch (e) {
    // proceed anyway
  }
}

/**
 * Navigate to book-by-time, handling phone verification redirects
 */
export async function navigateToBookByTime(page, studentId, baseUrl, phoneVerificationPage, maxRetries = 3) {
  const url = `${baseUrl.replace(/\/$/, '')}/student/${studentId}/book-by-time`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);

  for (let i = 0; i < maxRetries; i++) {
    if (new RegExp(`/student/${studentId}/book-by-time`).test(page.url())) {
      return true;
    }
    if (await isOnPhoneVerification(page)) {
      await handlePhoneVerificationIfPresent(page, phoneVerificationPage);
      await page.waitForTimeout(750);
      await page.goto(url);
      await page.waitForTimeout(750);
    } else {
      break;
    }
  }
  return new RegExp(`/student/${studentId}/book-by-time`).test(page.url());
}
