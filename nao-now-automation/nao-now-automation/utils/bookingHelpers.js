/**
 * Shared booking flow helpers
 */

import { STUDENT_EMAIL, STUDENT_PASSWORD } from './credentials.js';

const NEXT_MONTH_BUTTON =
  '#mentors > div > div.bg-white.border.rounded-xl > header > div > div.mb-6.flex.items-center.gap-4 > div > button:nth-child(2)';

const SELECT_DIFFERENT_TIME_BUTTON = '#mentors > div > div.text-center.py-12 > button';

/** Clicks the "Book" button in the time slot confirmation modal (e.g. "Tuesday, March 31st, 10:15 PM - 10:40 PM") */
export async function clickTimeSlotModalBook(page) {
  const bookBtn = page.getByRole('button', { name: /^Book$/i });
  try {
    await bookBtn.first().waitFor({ state: 'visible', timeout: 8000 });
    await bookBtn.first().click({ timeout: 5000 });
    await page.waitForTimeout(1500);
    return true;
  } catch {
    return false;
  }
}

export async function performLoginForBooking(page, loginPage, phoneVerificationPage, handlePhoneVerification) {
  await loginPage.goto();
  await loginPage.openEmailLogin();
  await loginPage.loginWithEmail(STUDENT_EMAIL, STUDENT_PASSWORD);
  await loginPage.selectStudentByName('student5');
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);
  await handlePhoneVerification(page, phoneVerificationPage);
}

export async function selectTimeSlotWithMentors(page, maxRetries = 30) {
  const slotsLocator = page.locator('text=/\\d{1,2}:\\d{2}\\s?(AM|PM)/i');
  const triedIndices = new Set([0]); // Test already clicked first slot (index 0)

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    await page.waitForTimeout(1500);
    const noMentorsMsg = page.getByText(/No mentors available for this time/i);
    if ((await noMentorsMsg.count()) === 0) return;

    const backToCalendarBtn = page.locator(SELECT_DIFFERENT_TIME_BUTTON)
      .or(page.getByRole('button', { name: /Select Different Time|Select date/i }))
      .or(page.locator('button:has-text("Select Different Time")'))
      .or(page.locator('button:has-text("Select date")'));
    if ((await backToCalendarBtn.count()) > 0) {
      await backToCalendarBtn.first().click();
      await page.waitForTimeout(1500);
    }

    const slots = page.locator('text=/\\d{1,2}:\\d{2}\\s?(AM|PM)/i');
    const count = await slots.count();
    if (count === 0) break;

    let idx = -1;
    for (let i = 0; i < count; i++) {
      if (!triedIndices.has(i)) {
        idx = i;
        triedIndices.add(i);
        break;
      }
    }
    if (idx < 0) idx = attempt % count;
    if (attempt === 0 && count > 1) {
      idx = 1;
      triedIndices.add(1);
    }

    const el = slots.nth(idx);
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await el.click({ force: true, timeout: 5000 });
    await page.waitForTimeout(1000);
    await clickTimeSlotModalBook(page);
    await page.waitForTimeout(1200);
  }

  throw new Error(`No time slot with available mentors after ${maxRetries} attempts`);
}

export async function selectFirstAvailableMentorTime(page) {
  if (page.isClosed()) throw new Error('Page was closed');
  await page.waitForTimeout(1000);
  try {
    await page.waitForFunction(
      () => {
        const mentorElements = document.querySelectorAll('h2, h3');
        for (const el of mentorElements) {
          if (/^(Alex|divi|Stefanie|Chisara|Rachel|igortest2)$/i.test(el.textContent?.trim())) {
            return true;
          }
        }
        return false;
      },
      { timeout: 15000 }
    );
  } catch (e) {
    // Proceed anyway
  }

  const mentorCards = page.locator(
    'div.w-full.space-y-6.p-4.border, div[class*="space-y-6"][class*="p-4"], div[class*="space-y"][class*="border"]'
  );
  let mentorCount = await mentorCards.count();

  if (mentorCount === 0) {
    const allDivs = page.locator('div');
    const divCount = await allDivs.count();
    for (let i = 0; i < Math.min(divCount, 150); i++) {
      const div = allDivs.nth(i);
      const hasHeading = (await div.locator('h2, h3').count()) > 0;
      const hasTimeButtons = (await div.locator('button').filter({ hasText: /\d{1,2}:\d{2}\s?(AM|PM)/i }).count()) > 0;
      if (hasHeading && hasTimeButtons) {
        const headingText = await div.locator('h2, h3').first().textContent();
        if (headingText && headingText.trim().length > 0) {
          const timeButtons = div.locator('button').filter({ hasText: /\d{1,2}:\d{2}\s?(AM|PM)/i });
          const btnCount = await timeButtons.count();
          for (let j = 0; j < btnCount; j++) {
            const btn = timeButtons.nth(j);
            if (!(await btn.evaluate((el) => el.hasAttribute('disabled')))) {
              await btn.click();
              await page.waitForTimeout(1500);
              return;
            }
          }
        }
      }
    }
    throw new Error('No mentor cards with available times found');
  }

  for (let i = 0; i < mentorCount; i++) {
    const card = mentorCards.nth(i);
    const timeButtons = card.locator('button').filter({ hasText: /\d{1,2}:\d{2}\s?(AM|PM)/i });
    const btnCount = await timeButtons.count();
    for (let j = 0; j < btnCount; j++) {
      const btn = timeButtons.nth(j);
      if (!(await btn.evaluate((el) => el.hasAttribute('disabled')))) {
        await btn.click();
        await page.waitForTimeout(1500);
        return;
      }
    }
  }
  throw new Error('No mentors with available times found');
}

export { NEXT_MONTH_BUTTON, SELECT_DIFFERENT_TIME_BUTTON };
