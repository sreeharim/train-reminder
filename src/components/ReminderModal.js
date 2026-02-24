import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Modal,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { getBookingOpenDate, formatDateLong, formatDateShort, BOOKING_WINDOW_DAYS } from '../utils/bookingLogic';
import {
    COLORS,
    SPACING,
    FONT_SIZES,
    FONT_WEIGHTS,
    BORDER_RADIUS,
    SHADOWS,
} from '../styles/theme';

export default function ReminderModal({ visible, onClose, onSave, editingReminder }) {
    const [date, setDate] = useState(new Date());
    const [note, setNote] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showNoteError, setShowNoteError] = useState(false);

    const isEditing = !!editingReminder;

    useEffect(() => {
        if (editingReminder) {
            setDate(new Date(editingReminder.date));
            setNote(editingReminder.note);
        } else {
            // Default to 61 days from now so the reminder is in the future
            const defaultDate = new Date();
            defaultDate.setDate(defaultDate.getDate() + BOOKING_WINDOW_DAYS + 1);
            setDate(defaultDate);
            setNote('');
            setShowNoteError(false);
        }
    }, [editingReminder, visible]);

    const handleDateChange = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const handleSave = () => {
        if (note.trim().length === 0) {
            setShowNoteError(true);
            return;
        }
        setShowNoteError(false);
        onSave({
            id: editingReminder ? editingReminder.id : Date.now().toString(),
            date: date.toISOString(),
            note: note.trim(),
        });
        setDate(new Date());
        setNote('');
    };

    const bookingOpenDate = getBookingOpenDate(date);
    const formattedTravelDate = formatDateLong(date);
    const formattedBookingDate = formatDateShort(bookingOpenDate);
    const isBookingInPast = bookingOpenDate <= new Date();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <KeyboardAvoidingView
                    behavior="padding"
                    style={styles.keyboardView}
                >
                    <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
                        {/* Handle bar */}
                        <View style={styles.handleBar} />

                        <ScrollView
                            bounces={false}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {/* Header */}
                            <Text style={styles.title}>
                                {isEditing ? 'Edit Reminder' : 'New Reminder'}
                            </Text>

                            {/* Travel Date Selector */}
                            <Text style={styles.label}>Travel Date</Text>
                            <TouchableOpacity
                                style={styles.dateButton}
                                onPress={() => setShowDatePicker(true)}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name="calendar-outline"
                                    size={20}
                                    color={COLORS.primary}
                                />
                                <Text style={styles.dateText}>{formattedTravelDate}</Text>
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color={COLORS.textMuted}
                                />
                            </TouchableOpacity>

                            {showDatePicker && (
                                <DateTimePicker
                                    value={date}
                                    mode="date"
                                    display="default"
                                    onChange={handleDateChange}
                                    minimumDate={new Date()}
                                />
                            )}

                            {/* Computed Reminder Date Info */}
                            <View style={styles.reminderInfo}>
                                <View style={styles.reminderInfoIcon}>
                                    <Ionicons name="notifications" size={16} color={COLORS.primary} />
                                </View>
                                <View style={styles.reminderInfoContent}>
                                    <Text style={styles.reminderInfoLabel}>
                                        Booking opens & reminder fires at
                                    </Text>
                                    <Text style={styles.reminderInfoDate}>
                                        {formattedBookingDate}
                                    </Text>
                                    {isBookingInPast && (
                                        <Text style={styles.reminderInfoWarning}>
                                            ⚠ This date has already passed — no notification will be sent
                                        </Text>
                                    )}
                                </View>
                            </View>

                            {/* Note Input */}
                            <Text style={styles.label}>
                                Reminder Note <Text style={styles.requiredStar}>*</Text>
                            </Text>
                            <TextInput
                                style={[
                                    styles.textArea,
                                    showNoteError && note.trim().length === 0 && styles.textAreaError,
                                ]}
                                placeholder="e.g. Book Rajdhani Express, PNR: 1234567890, Coach B3..."
                                placeholderTextColor={COLORS.textMuted}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                                value={note}
                                onChangeText={(text) => {
                                    setNote(text);
                                    if (text.trim().length > 0) setShowNoteError(false);
                                }}
                            />
                            {showNoteError && note.trim().length === 0 && (
                                <Text style={styles.errorText}>
                                    Please enter a reminder note
                                </Text>
                            )}

                            {/* Buttons */}
                            <View style={styles.buttonRow}>
                                <TouchableOpacity
                                    style={styles.cancelBtn}
                                    onPress={onClose}
                                    activeOpacity={0.7}
                                >
                                    <Text style={styles.cancelBtnText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.saveBtn}
                                    onPress={handleSave}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="checkmark" size={20} color="#FFF" />
                                    <Text style={styles.saveBtnText}>
                                        {isEditing ? 'Update' : 'Save'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </Pressable>
                </KeyboardAvoidingView>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: COLORS.overlay,
        justifyContent: 'flex-end',
    },
    keyboardView: {
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: BORDER_RADIUS.xl,
        borderTopRightRadius: BORDER_RADIUS.xl,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xl + 8,
        paddingTop: SPACING.sm,
    },
    handleBar: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.border,
        alignSelf: 'center',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: SPACING.lg,
    },
    label: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: SPACING.sm,
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surfaceAlt,
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    dateText: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.text,
        marginLeft: SPACING.sm,
    },
    reminderInfo: {
        flexDirection: 'row',
        backgroundColor: '#ECFDF5',
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.lg,
        borderWidth: 1,
        borderColor: '#A7F3D0',
        gap: SPACING.sm,
    },
    reminderInfoIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#D1FAE5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    reminderInfoContent: {
        flex: 1,
    },
    reminderInfoLabel: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textSecondary,
        fontWeight: FONT_WEIGHTS.medium,
        marginBottom: 2,
    },
    reminderInfoDate: {
        fontSize: FONT_SIZES.md,
        color: COLORS.primaryDark,
        fontWeight: FONT_WEIGHTS.bold,
    },
    reminderInfoWarning: {
        fontSize: FONT_SIZES.xs,
        color: '#B45309',
        fontWeight: FONT_WEIGHTS.medium,
        marginTop: 4,
    },
    textArea: {
        backgroundColor: COLORS.surfaceAlt,
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.md,
        fontSize: FONT_SIZES.md,
        color: COLORS.text,
        minHeight: 100,
        marginBottom: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        lineHeight: 22,
    },
    textAreaError: {
        borderColor: '#EF4444',
        borderWidth: 1.5,
    },
    requiredStar: {
        color: '#EF4444',
        fontSize: FONT_SIZES.sm,
    },
    errorText: {
        color: '#EF4444',
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.medium,
        marginTop: -SPACING.md,
        marginBottom: SPACING.md,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },
    cancelBtn: {
        flex: 1,
        height: 50,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.surfaceAlt,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cancelBtnText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.textSecondary,
    },
    saveBtn: {
        flex: 2,
        height: 50,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: SPACING.xs,
        ...SHADOWS.lg,
    },
    saveBtnDisabled: {
        backgroundColor: COLORS.textMuted,
        shadowOpacity: 0,
        elevation: 0,
    },
    saveBtnText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: '#FFFFFF',
    },
});
