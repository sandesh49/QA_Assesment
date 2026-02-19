# NAO NOW Automation – Assessment Test

End-to-end Playwright automation for NAO NOW student flows (login, lesson booking) with Allure reporting.

## Quick Start

```bash
cd nao-now-automation
npm install
npx playwright install chromium
npm test
```

---

## Table of Contents

- [Overview](#overview)
- [Approach](#approach)
- [Architecture](#architecture)
- [Implementation](#implementation)
- [Tests](#tests)
- [Setup](#setup)
- [Running Tests](#running-tests)
- [Allure Reporting](#allure-reporting)
- [Configuration](#configuration)
- [Credentials](#credentials)
- [Project Structure](#project-structure)

---

## Overview

This project automates critical NAO NOW student journeys:

1. **Login flow** – Email login, student selection, optional phone verification
2. **Lesson booking flow** – Package selection, calendar navigation, time slot selection, mentor selection, booking confirmation

The automation targets `dashboard-dev.naonow.com` and handles dynamic UI states (modals, phone verification, “no mentors” retries) without brittle selectors.

---

## Approach

### Design Principles

- **Page Object Model (POM)** – Each page has a dedicated class with locators and actions
- **Dynamic flow handling** – Conditional logic for variable UI (modals, verification, empty states)
- **Resilient selectors** – Role-based and text-based locators with fallbacks
- **One test per flow** – Single comprehensive test per page to reduce runtime and maintenance
- **Step-based reporting** – `test.step()` for Allure step breakdown

### Dynamic Handling Strategy

| Scenario | Handling |
|----------|----------|
| Phone verification | `handlePhoneVerificationIfPresent` – uses env vars or skips |
| “Schedule a lesson” modal | `handleScheduleModalIfPresent` – clicks “Book by Time” |
| No mentors for time slot | `selectTimeSlotWithMentors` – clicks “Select Different Time”, picks 2nd slot, retries |
| Time slot confirmation modal | `clickTimeSlotModalBook` – clicks “Book” in modal to proceed to Select mentor |
| Package selection | Skips disabled “Speaking” buttons (e.g. -2/36 lessons) |
| Calendar navigation | `navigateToNextMonth` – moves to March+ for future availability |

---

## Architecture

```
nao-now-automation/
├── pages/                 # Page Object Model
│   ├── loginPage.js
│   ├── dashboardPage.js
│   ├── phoneVerificationPage.js
│   └── bookingPage.js
├── tests/                 # E2E tests
│   ├── login.test.js      # @login
│   └── bookLesson.test.js # @booking
├── utils/
│   ├── credentials.js     # Test credentials
│   ├── flowHelpers.js     # Dynamic flow handling (modals, verification, navigation)
│   └── bookingHelpers.js  # Booking-specific logic (time slots, mentors, retries)
├── playwright.config.js
└── package.json
```

---

## Implementation

### Page Objects

| Page | Purpose |
|------|---------|
| **LoginPage** | Landing, email login form, credentials, student selection |
| **DashboardPage** | Dashboard assertions, `getStudentIdFromUrl()` for navigation |
| **PhoneVerificationPage** | Phone input, code input, navigation via env vars |
| **BookingPage** | Book-by-time assertions, package selection, calendar, booking confirmation |

### Flow Helpers (`utils/flowHelpers.js`)

| Function | Purpose |
|----------|---------|
| `isOnPhoneVerification` | Detects phone verification page by URL or UI |
| `handlePhoneVerificationIfPresent` | Fills phone/code from env, or skips if not on verification |
| `handleScheduleModalIfPresent` | Clicks “Book by Time” in “Schedule a lesson” dialog |
| `closeModalsIfPresent` | Closes open dialogs (Close, ×) without blocking booking popups |
| `navigateToBookByTime` | Navigates to `/student/{id}/book-by-time`, handles verification redirects |

### Booking Helpers (`utils/bookingHelpers.js`)

| Function | Purpose |
|----------|---------|
| `performLoginForBooking` | Shared login flow for booking tests |
| `clickTimeSlotModalBook` | Clicks “Book” in time slot confirmation modal (e.g. “Tuesday, March 31st, 10:15 PM”) |
| `selectTimeSlotWithMentors` | If “No mentors available”, clicks “Select Different Time”, picks 2nd slot, retries up to 30 times |
| `selectFirstAvailableMentorTime` | Finds mentor cards, clicks first available time slot button |

### No-Mentors Retry Logic

When the Select mentor screen shows “No mentors available for this time”:

1. Click “Select Different Time” (or “Select date”)
2. Return to calendar
3. Select 2nd time slot (index 1) on first retry; then cycle through others
4. Click “Book” in the time slot confirmation modal
5. Re-check for mentors; repeat until mentors appear or max retries reached

---

## Tests

### Login Test (`tests/login.test.js`)

**Tag:** `@login`

**Steps:**
1. Landing page loads
2. Open email login form
3. Submit credentials
4. Select student (student5)
5. Handle phone verification if present
6. Assert dashboard loads

### Booking Test (`tests/bookLesson.test.js`)

**Tag:** `@booking`  
**Timeout:** 180 seconds

**Steps:**
1. Login and navigate to book-by-time
2. Package selection (Speaking, skip disabled)
3. Open calendar and navigate month
4. Select time slot with mentor availability (with retries)
5. Select mentor and complete booking
6. Verify booking confirmation

### Running by Tag

```bash
npx playwright test --grep "@login"
npx playwright test --grep "@booking"
```

---

## Setup

```bash
cd nao-now-automation
npm install
npx playwright install chromium   # Install browser (run once)
```

---

## Running Tests

```bash
# Run all tests
npm test

# Run with Allure report
npm run test:allure

# Run headless
npm run test:headless

# Run single test file
npx playwright test tests/login.test.js
npx playwright test tests/bookLesson.test.js

# Run by tag
npx playwright test --grep "@login"
npx playwright test --grep "@booking"

# Single worker (recommended for booking test stability)
npx playwright test --workers=1
```

---

## Allure Reporting

```bash
# Generate report from existing results
npm run report:generate

# Open report in browser
npm run report:open
```

Reports include:
- Step-by-step breakdown
- Screenshots on failure
- Video on failure
- Environment info

---

## Configuration

### Environment (`.env`)

```
NAO_NOW_BASE_URL=https://dashboard-dev.naonow.com
NAO_PHONE=+1234567890          # Optional – for phone verification
NAO_VERIFICATION_CODE=123456   # Optional – for phone verification
```

### Playwright Config (`playwright.config.js`)

- **Timeout:** 180 seconds per test
- **Viewport:** 1280×720
- **Headless:** false (visible browser)
- **Screenshot:** on failure
- **Video:** retained on failure

---

## Credentials

Default credentials in `utils/credentials.js`:

- **Email:** `student5@naonow.com`
- **Password:** `test123`

Override via `.env` if needed.

---

## Project Structure

```
nao-now-automation/
├── pages/
│   ├── loginPage.js           # Login, email form, student selection
│   ├── dashboardPage.js       # Dashboard, student ID extraction
│   ├── phoneVerificationPage.js
│   └── bookingPage.js        # Package, calendar, booking confirmation
├── tests/
│   ├── login.test.js         # @login
│   └── bookLesson.test.js    # @booking
├── utils/
│   ├── credentials.js
│   ├── flowHelpers.js        # Modals, verification, navigation
│   └── bookingHelpers.js     # Time slots, mentors, retries
├── playwright.config.js
├── package.json
└── README.md
```

---

## Notes

- Use `--workers=1` if tests are flaky or time out
- Phone verification can be skipped if env vars are not set (flow continues)
- Booking test navigates to next month (March+) for future availability
- Mentor names used in detection: Alex, divi, Stefanie, Chisara, Rachel, igortest2
