/**
 * GraphQL API utility for NAO Now backend
 * Handles GraphQL queries for booking slots and other operations
 */

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const GRAPHQL_ENDPOINT = process.env.GRAPHQL_ENDPOINT || 'https://api-dev-service-biprcbjdaa-du.a.run.app/graphql';

/**
 * Generic GraphQL query function using browser context
 * @param {Page} page - Playwright Page instance (for authentication context)
 * @param {string} query - GraphQL query string
 * @param {object} variables - Query variables
 * @returns {Promise<object>} Response data
 */
async function queryGraphQL(page, query, variables) {
  const endpoint = process.env.GRAPHQL_ENDPOINT || 'https://api-dev-service-biprcbjdaa-du.a.run.app/graphql';
  
  try {
    // Get cookies from the page to ensure authentication
    const cookies = await page.context().cookies();
    const cookieHeader = cookies
      .map(cookie => `${cookie.name}=${cookie.value}`)
      .join('; ');

    console.log(`Making GraphQL request to ${endpoint} with ${cookies.length} cookies`);

    // Use page.request with explicit cookies
    const response = await page.request.post(endpoint, {
      data: {
        query,
        variables,
      },
      headers: {
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok()) {
      console.error(`GraphQL request failed with status ${response.status()}`);
      console.error(`Response: ${await response.text()}`);
      throw new Error(`GraphQL request failed: ${response.status()} ${response.statusText()}`);
    }

    const data = await response.json();

    if (data.errors) {
      throw new Error(`GraphQL error: ${JSON.stringify(data.errors)}`);
    }

    return data.data;
  } catch (error) {
    console.error('GraphQL query error:', error);
    throw error;
  }
}

/**
 * Get available booking slots for a student
 * Queries package subscriptions and filters for available slots
 * @param {Page} page - Playwright Page instance (for authentication context)
 * @param {number} studentId - Student ID
 * @returns {Promise<Array>} Array of available booking slots with formatted times
 */
async function getAvailableBookingSlots(page, studentId) {
  const query = `
    query packageSubscriptions($studentId: ID!) {
      packageSubscriptions: activePackageSubscriptions(studentId: $studentId) {
        id
        periodStart
        periodEnd
        credits
        isExpired
        package {
          id
          course {
            title
          }
        }
        lessons {
          id
          startAt
          duration
          status
        }
      }
    }
  `;

  try {
    const data = await queryGraphQL(page, query, { studentId: String(studentId) });
    const slots = [];

    if (data.packageSubscriptions && Array.isArray(data.packageSubscriptions)) {
      for (const subscription of data.packageSubscriptions) {
        // Skip expired subscriptions
        if (subscription.isExpired) {
          continue;
        }

        if (subscription.lessons && Array.isArray(subscription.lessons)) {
          for (const lesson of subscription.lessons) {
            // Get future lessons that can be booked
            // Filter for pending, approved, or confirmed status (adjust based on actual values)
            const now = new Date();
            const lessonDate = new Date(lesson.startAt);
            
            if (lessonDate > now && (lesson.status === 'approved' || lesson.status === 'pending')) {
              slots.push({
                id: lesson.id,
                startAt: lesson.startAt,
                startAtISO: new Date(lesson.startAt),
                duration: lesson.duration,
                status: lesson.status,
                formattedTime: formatLessonTime(lesson.startAt),
                subscriptionId: subscription.id,
                packageTitle: subscription.package?.course?.title || 'Unknown',
              });
            }
          }
        }
      }
    }

    // Sort by date
    slots.sort((a, b) => new Date(a.startAt) - new Date(b.startAt));

    console.log(`Found ${slots.length} available booking slots`);
    return slots;
  } catch (error) {
    console.error('Failed to get available booking slots:', error);
    throw error;
  }
}

/**
 * Format lesson time from ISO format to readable format
 * Example: "2026-02-28T19:30:00.000Z" => "7:30 PM"
 * @param {string} isoDateTime - ISO datetime string
 * @returns {string} Formatted time string
 */
function formatLessonTime(isoDateTime) {
  const date = new Date(isoDateTime);
  const hours = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${period}`;
}

/**
 * Get formatted date from ISO datetime
 * Example: "2026-02-28T19:30:00.000Z" => "Feb 28"
 * @param {string} isoDateTime - ISO datetime string
 * @returns {string} Formatted date string
 */
function formatLessonDate(isoDateTime) {
  const date = new Date(isoDateTime);
  const options = { month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

/**
 * Find next available booking slot
 * @param {Page} page - Playwright Page instance (for authentication context)
 * @param {number} studentId - Student ID
 * @returns {Promise<object|null>} Next available slot or null if none found
 */
async function getNextAvailableSlot(page, studentId) {
  const slots = await getAvailableBookingSlots(page, studentId);
  
  if (slots.length === 0) {
    console.warn('No available booking slots found');
    return null;
  }

  // Return first available slot in future
  const now = new Date();
  const futureSlot = slots.find(slot => new Date(slot.startAt) > now);
  
  return futureSlot || slots[0];
}

export {
  queryGraphQL,
  getAvailableBookingSlots,
  getNextAvailableSlot,
  formatLessonTime,
  formatLessonDate,
};
