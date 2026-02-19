import { expect } from '@playwright/test';

class DashboardPage {
  constructor(page) {
    this.page = page;
  }

  async assertOnDashboardForStudent(studentName = 'student5') {
    await expect(this.page).toHaveURL(/student\/\d+\//, { timeout: 10000 });
    await this.page.waitForLoadState('load');
  }

  getStudentIdFromUrl() {
    const match = this.page.url().match(/student\/(\d+)(?:\/|$)/);
    return match ? parseInt(match[1], 10) : null;
  }
}

export default DashboardPage;


