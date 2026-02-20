/**
 * Booking Logic Utilities
 *
 * Indian Railways opens reservations 60 days before the journey date at 8:00 AM IST.
 * This module computes the reminder date/time and provides helpers.
 */

const BOOKING_WINDOW_DAYS = 60;
const BOOKING_OPEN_HOUR = 8; // 8 AM
const BOOKING_OPEN_MINUTE = 0;

/**
 * Given a travel date, compute the date when booking opens (60 days before at 8 AM).
 * @param {Date|string} travelDate
 * @returns {Date}
 */
export function getBookingOpenDate(travelDate) {
    const travel = new Date(travelDate);
    const bookingDate = new Date(travel);
    bookingDate.setDate(bookingDate.getDate() - BOOKING_WINDOW_DAYS);
    bookingDate.setHours(BOOKING_OPEN_HOUR, BOOKING_OPEN_MINUTE, 0, 0);
    return bookingDate;
}

/**
 * Format a date as "Mon, 5 Mar 2026"
 */
export function formatDateShort(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

/**
 * Format a date as "Thursday, March 5, 2026"
 */
export function formatDateLong(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Compute days until a given date from today.
 * Returns negative if the date is in the past.
 */
export function daysUntil(date) {
    const target = new Date(date);
    const now = new Date();
    // Zero out time for day-level comparison
    target.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    const diff = target - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export { BOOKING_WINDOW_DAYS, BOOKING_OPEN_HOUR };
