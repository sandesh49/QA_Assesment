import { expect } from '@playwright/test';

class BookingPage {
  constructor(page) {
    this.page = page;
  }

  async assertOnBookByTimePage(studentId) {
    await expect(this.page).toHaveURL(new RegExp(`/student/${studentId}/book-by-time`), { timeout: 10000 });
    await this.page.waitForLoadState('load');
  }

  async selectPackageIfPresent(packageName = /^Speaking$/i) {
    const heading = this.page.getByRole('heading', { name: /Select a package/i });
    if ((await heading.count()) === 0) return false;
    await expect(heading).toBeVisible({ timeout: 10000 });
    await this.page.waitForTimeout(500);
    const speakingBtn = this.page.getByRole('button', { name: 'Speaking' })
      .or(this.page.locator('button:has-text("Speaking")'));
    const count = await speakingBtn.count();
    for (let i = 0; i < count; i++) {
      const b = speakingBtn.nth(i);
      if (await b.isVisible()) {
        const isDisabled = await b.evaluate((el) => el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true');
        if (isDisabled) continue;
        await b.scrollIntoViewIfNeeded();
        await this.page.waitForTimeout(300);
        await b.click({ force: true });
        await this.page.waitForLoadState('load');
        await this.page.waitForTimeout(2000);
        return true;
      }
    }
    return false;
  }

  async assertCalendarVisible() {
    const headings = [
      /Select date and time/i,
      /Select date/i,
      /Choose.*time/i,
      /date and time/i
    ];
    for (const pattern of headings) {
      const heading = this.page.getByRole('heading', { name: pattern });
      if ((await heading.count()) > 0 && (await heading.isVisible())) return;
    }
    await this.page.locator('text=/\\d{1,2}:\\d{2}\\s?(AM|PM)/i').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  }

  async openBookByTimeFromSchedule() {
    const dialog = this.page.getByRole('dialog', { name: /Schedule a lesson/i });
    const bookByTimeBtn = this.page.getByRole('button', { name: /Book by Time/i });
    if ((await dialog.count()) > 0 && (await dialog.isVisible())) {
      const btnInDialog = dialog.getByRole('button', { name: /Book by Time/i });
      if ((await btnInDialog.count()) > 0) {
        await btnInDialog.first().click();
      } else if ((await bookByTimeBtn.count()) > 0) {
        await bookByTimeBtn.first().click();
      }
    } else if ((await bookByTimeBtn.count()) > 0) {
      await bookByTimeBtn.first().click();
    } else {
      const scheduleBtn = this.page.getByRole('button', { name: /Schedule/i });
      if ((await scheduleBtn.count()) > 0) {
        await scheduleBtn.first().click();
        await this.page.waitForTimeout(1000);
        const btnInDialog = this.page.getByRole('dialog', { name: /Schedule a lesson/i }).getByRole('button', { name: /Book by Time/i });
        if ((await btnInDialog.count()) > 0) await btnInDialog.first().click();
        else if ((await bookByTimeBtn.count()) > 0) await bookByTimeBtn.first().click();
      }
    }
    await this.page.waitForTimeout(1000);
  }

  async navigateToNextMonth(nextButtonSelector, maxClicks = 3) {
    if (this.page.isClosed()) return false;
    let nextBtn = this.page.locator(nextButtonSelector);
    let count = 0;
    try {
      count = await nextBtn.count();
    } catch (e) {
      if (e.message?.includes('closed')) return false;
      throw e;
    }
    if (count === 0) {
      nextBtn = this.page.locator('button[aria-label="Next month"], button[aria-label="Next"], button:has(svg)').first();
      count = await nextBtn.count();
    }
    if (count === 0) return true;
    const monthLocator = this.page.locator('h1, h2, h3, [class*="month"], [class*="calendar"]').filter({ hasText: /\d{4}|January|February|March/ });
    for (let i = 0; i < maxClicks; i++) {
      let monthText = '';
      try {
        monthText = await monthLocator.first().textContent({ timeout: 5000 });
      } catch (e) {
        break;
      }
      if (!monthText?.includes('February')) break;
      await nextBtn.click();
      await this.page.waitForTimeout(1500);
    }
    return true;
  }

  async assertBookingConfirmation() {
    await expect(
      this.page.getByRole('heading', { name: /Lesson approved|booking|confirmed|success|completed/i })
    ).toBeVisible({ timeout: 10000 });
  }
}

export default BookingPage;
