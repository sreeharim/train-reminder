/**
 * Notification Service
 *
 * Handles scheduling and cancelling local push notifications
 * for train ticket booking reminders using expo-notifications.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getBookingOpenDate } from './bookingLogic';

// Configure how notifications are handled when the app is in the foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

/**
 * Request notification permissions from the user.
 * @returns {boolean} whether permissions were granted
 */
export async function requestNotificationPermissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        return false;
    }

    // Android requires a notification channel
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('booking-reminders', {
            name: 'Booking Reminders',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#059669',
            sound: 'default',
        });
    }

    return true;
}

/**
 * Schedule a local notification for a booking reminder.
 * Fires at the booking open time (60 days before travel, 8 AM).
 *
 * @param {object} reminder - { id, date (travel date ISO), note }
 * @returns {string|null} notification identifier, or null if can't schedule
 */
export async function scheduleBookingNotification(reminder) {
    const bookingOpenDate = getBookingOpenDate(reminder.date);
    const now = new Date();

    // Don't schedule if the booking date has already passed
    if (bookingOpenDate <= now) {
        return null;
    }

    // Calculate seconds until the notification should fire
    const secondsUntil = Math.floor((bookingOpenDate.getTime() - now.getTime()) / 1000);

    const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
            title: '🚂 Train Booking Opens Now!',
            body: reminder.note,
            data: { reminderId: reminder.id },
            sound: 'default',
            ...(Platform.OS === 'android' && { channelId: 'booking-reminders' }),
        },
        trigger: {
            type: 'timeInterval',
            seconds: secondsUntil,
            repeats: false,
        },
    });

    return notificationId;
}

/**
 * Cancel a previously scheduled notification.
 * @param {string} notificationId
 */
export async function cancelBookingNotification(notificationId) {
    if (notificationId) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
    }
}

/**
 * Cancel all scheduled notifications (for cleanup).
 */
export async function cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Send a test notification after a short delay (5 seconds).
 * Used for verifying that notifications work on the device.
 */
export async function sendTestNotification() {
    await Notifications.scheduleNotificationAsync({
        content: {
            title: '🚂 Train Booking Opens Now!',
            body: 'This is a test notification — your booking reminders are working!',
            sound: 'default',
            ...(Platform.OS === 'android' && { channelId: 'booking-reminders' }),
        },
        trigger: {
            type: 'timeInterval',
            seconds: 5,
            repeats: false,
        },
    });
}
