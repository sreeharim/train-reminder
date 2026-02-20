import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getBookingOpenDate, formatDateShort, daysUntil } from '../utils/bookingLogic';
import {
    COLORS,
    SPACING,
    FONT_SIZES,
    FONT_WEIGHTS,
    BORDER_RADIUS,
    SHADOWS,
} from '../styles/theme';

export default function ReminderCard({ reminder, onEdit, onDelete }) {
    const travelDate = new Date(reminder.date);
    const bookingDate = getBookingOpenDate(reminder.date);

    const travelDay = travelDate.getDate();
    const travelMonth = travelDate.toLocaleDateString('en-US', { month: 'short' });
    const travelYear = travelDate.getFullYear();

    const daysToBooking = daysUntil(bookingDate);
    const isBookingPast = daysToBooking < 0;
    const isBookingSoon = daysToBooking >= 0 && daysToBooking <= 3;

    const bookingDateStr = formatDateShort(bookingDate);

    // Status badge
    let statusText, statusStyle;
    if (isBookingPast) {
        statusText = 'Booking Open';
        statusStyle = styles.statusOpen;
    } else if (isBookingSoon) {
        statusText = daysToBooking === 0 ? 'Today!' : `In ${daysToBooking}d`;
        statusStyle = styles.statusSoon;
    } else {
        statusText = `In ${daysToBooking}d`;
        statusStyle = styles.statusNormal;
    }

    return (
        <View style={styles.card}>
            {/* Date Badge — shows travel date */}
            <View style={[styles.dateBadge, isBookingPast && styles.dateBadgePast]}>
                <Text style={styles.dateBadgeDay}>{travelDay}</Text>
                <Text style={styles.dateBadgeMonth}>{travelMonth}</Text>
                <Text style={styles.dateBadgeYear}>{travelYear}</Text>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {/* Reminder note */}
                <Text style={styles.note} numberOfLines={2}>
                    {reminder.note}
                </Text>

                {/* Booking date row */}
                <View style={styles.bookingRow}>
                    <Ionicons name="notifications-outline" size={12} color={COLORS.textMuted} />
                    <Text style={styles.bookingDate}>{bookingDateStr}</Text>
                    <View style={[styles.statusBadge, statusStyle]}>
                        <Text style={[styles.statusText, isBookingPast && styles.statusTextOpen]}>
                            {statusText}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => onEdit(reminder)}
                    activeOpacity={0.6}
                >
                    <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.deleteBtn]}
                    onPress={() => onDelete(reminder.id)}
                    activeOpacity={0.6}
                >
                    <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.sm + 4,
        ...SHADOWS.sm,
    },
    dateBadge: {
        width: 56,
        height: 64,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.sm + 4,
        flexShrink: 0,
    },
    dateBadgePast: {
        backgroundColor: COLORS.success,
    },
    dateBadgeDay: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: '#FFFFFF',
        lineHeight: 24,
    },
    dateBadgeMonth: {
        fontSize: 11,
        fontWeight: FONT_WEIGHTS.semibold,
        color: 'rgba(255,255,255,0.85)',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    dateBadgeYear: {
        fontSize: 10,
        fontWeight: FONT_WEIGHTS.medium,
        color: 'rgba(255,255,255,0.65)',
    },
    content: {
        flex: 1,
        marginRight: SPACING.sm,
        minWidth: 0,
    },
    note: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.text,
        lineHeight: 20,
        marginBottom: 6,
    },
    bookingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        flexWrap: 'wrap',
    },
    bookingDate: {
        fontSize: 11,
        color: COLORS.textSecondary,
        fontWeight: FONT_WEIGHTS.medium,
    },
    statusBadge: {
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: BORDER_RADIUS.full,
    },
    statusNormal: {
        backgroundColor: COLORS.surfaceAlt,
    },
    statusSoon: {
        backgroundColor: '#FEF3C7',
    },
    statusOpen: {
        backgroundColor: '#D1FAE5',
    },
    statusText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.textSecondary,
    },
    statusTextOpen: {
        color: '#065F46',
    },
    actions: {
        flexDirection: 'column',
        gap: SPACING.xs,
        flexShrink: 0,
    },
    actionBtn: {
        width: 32,
        height: 32,
        borderRadius: BORDER_RADIUS.sm,
        backgroundColor: COLORS.surfaceAlt,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteBtn: {
        backgroundColor: COLORS.dangerLight,
    },
});
