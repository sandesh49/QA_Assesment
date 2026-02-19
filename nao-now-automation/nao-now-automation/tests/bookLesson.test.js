import { test, expect } from '@playwright/test';
import LoginPage from '../pages/loginPage.js';
import DashboardPage from '../pages/dashboardPage.js';
import PhoneVerificationPage from '../pages/phoneVerificationPage.js';
import BookingPage from '../pages/bookingPage.js';
import { handlePhoneVerificationIfPresent } from '../utils/flowHelpers.js';
import {
  performLoginForBooking,
  selectTimeSlotWithMentors,
  selectFirstAvailableMentorTime,
  clickTimeSlotModalBook,
  NEXT_MONTH_BUTTON
} from '../utils/bookingHelpers.js';

const baseUrl = process.env.NAO_NOW_BASE_URL || 'https://dashboard-dev.naonow.com';

test.describe('NAO NOW Booking @booking', () => {

  test('Booking page - full flow @booking', { timeout: 180000 }, async ({ page }) => {
    const loginPage = new LoginPage(page);
    const phoneVerificationPage = new PhoneVerificationPage(page);
    const dashboardPage = new DashboardPage(page);
    const bookingPage = new BookingPage(page);

    await test.step('Login and navigate to book-by-time', async () => {
      await performLoginForBooking(page, loginPage, phoneVerificationPage, handlePhoneVerificationIfPresent);
      await dashboardPage.assertOnDashboardForStudent('student5');
      const studentId = dashboardPage.getStudentIdFromUrl();
      expect(studentId).toBeTruthy();
      const { navigateToBookByTime, handleScheduleModalIfPresent } = await import('../utils/flowHelpers.js');
      const reached = await navigateToBookByTime(page, studentId, baseUrl, phoneVerificationPage);
      expect(reached).toBeTruthy();
      await bookingPage.assertOnBookByTimePage(studentId);
      await handleScheduleModalIfPresent(page);
      await page.waitForTimeout(500);
    });

    await test.step('Package selection', async () => {
      const { handleScheduleModalIfPresent } = await import('../utils/flowHelpers.js');
      await handleScheduleModalIfPresent(page);
      await page.waitForTimeout(500);
      const selected = await bookingPage.selectPackageIfPresent();
      if (selected) {
        await page.waitForTimeout(2000);
        const onCalendar = (await page.locator('text=/\\d{1,2}:\\d{2}\\s?(AM|PM)|Select date and time/i').count()) > 0;
        const stillOnPackage = (await page.getByRole('heading', { name: /Select a package/i }).count()) > 0;
        if (stillOnPackage && !onCalendar) {
          throw new Error('Clicked Speaking but still on Select a package page');
        }
      }
    });

    await test.step('Open calendar and navigate month', async () => {
      const { closeModalsIfPresent, handleScheduleModalIfPresent } = await import('../utils/flowHelpers.js');
      const scheduleHandled = await handleScheduleModalIfPresent(page);
      if (scheduleHandled) await page.waitForTimeout(1500);
      await closeModalsIfPresent(page);
      await page.waitForTimeout(500);
      const timeSlotsVisible = (await page.locator('text=/\\d{1,2}:\\d{2}\\s?(AM|PM)/i').count()) > 0;
      if (!timeSlotsVisible) {
        await handleScheduleModalIfPresent(page);
        await bookingPage.openBookByTimeFromSchedule();
        await page.waitForTimeout(2000);
        await closeModalsIfPresent(page);
        await page.waitForTimeout(1000);
      }
      await bookingPage.assertCalendarVisible();
      await bookingPage.navigateToNextMonth(NEXT_MONTH_BUTTON);
    });

    await test.step('Select time slot with mentor availability', async () => {
      const { closeModalsIfPresent } = await import('../utils/flowHelpers.js');
      await closeModalsIfPresent(page);
      await page.waitForFunction(
        () => Array.from(document.querySelectorAll('*')).some(el =>
          /(\d{1,2}):(\d{2})\s?(AM|PM)/i.test(el.textContent || '')
        ),
        { timeout: 25000 }
      );
      const timeSlots = page.locator('text=/\\d{1,2}:\\d{2}\\s?(AM|PM)/i');
      await timeSlots.first().click({ force: true, timeout: 5000 });
      await page.waitForTimeout(1000);
      await clickTimeSlotModalBook(page);
      await selectTimeSlotWithMentors(page);
    });

    await test.step('Select mentor and complete booking', async () => {
      await selectTimeSlotWithMentors(page);
      await selectFirstAvailableMentorTime(page);
      const bookBtn = page.getByRole('button', { name: /^Book$/i });
      await expect(bookBtn.first()).toBeVisible({ timeout: 10000 });
      await bookBtn.first().click();
      const speakingBtn = page.getByRole('button', { name: /^Speaking$/i });
      if ((await speakingBtn.count()) > 0 && (await speakingBtn.first().isVisible())) {
        await speakingBtn.first().click();
      }
      await page.waitForTimeout(800);
      const popupBook = page.getByRole('button', { name: /^Book$/i });
      if ((await popupBook.count()) > 0) await popupBook.first().click();
      await page.waitForTimeout(1500);
      const finalBook = page.getByRole('button', { name: /Book lesson/i });
      if ((await finalBook.count()) > 0) await finalBook.first().click();
    });

    await test.step('Verify booking confirmation', async () => {
      await bookingPage.assertBookingConfirmation();
    });
  });

});
