import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import ReminderCard from '../components/ReminderCard';
import ReminderModal from '../components/ReminderModal';
import EmptyState from '../components/EmptyState';
import {
    requestNotificationPermissions,
    scheduleBookingNotification,
    cancelBookingNotification,
} from '../utils/notifications';
import {
    COLORS,
    SPACING,
    FONT_SIZES,
    FONT_WEIGHTS,
    BORDER_RADIUS,
    SHADOWS,
} from '../styles/theme';

const STORAGE_KEY = '@trainreminder_reminders';

export default function HomeScreen() {
    const [reminders, setReminders] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const notificationsReady = useRef(false);
    const insets = useSafeAreaInsets();

    // Load reminders from storage on mount
    useEffect(() => {
        (async () => {
            try {
                const stored = await AsyncStorage.getItem(STORAGE_KEY);
                if (stored) {
                    setReminders(JSON.parse(stored));
                }
            } catch (e) {
                console.warn('Failed to load reminders:', e);
            }
            setIsLoaded(true);
        })();
    }, []);

    // Save reminders to storage whenever they change (after initial load)
    useEffect(() => {
        if (!isLoaded) return;
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reminders)).catch((e) =>
            console.warn('Failed to save reminders:', e)
        );
    }, [reminders, isLoaded]);

    // Request notification permissions on mount
    useEffect(() => {
        (async () => {
            const granted = await requestNotificationPermissions();
            notificationsReady.current = granted;
            if (!granted) {
                Alert.alert(
                    'Notifications Disabled',
                    'Enable notifications in settings to receive booking reminders 60 days before your travel date.',
                    [{ text: 'OK' }]
                );
            }
        })();
    }, []);

    // Sort reminders by travel date ascending
    const sortedReminders = [...reminders].sort(
        (a, b) => new Date(a.date) - new Date(b.date)
    );

    const handleSave = async (reminder) => {
        // Cancel old notification if editing
        if (editingReminder && editingReminder.notificationId) {
            await cancelBookingNotification(editingReminder.notificationId);
        }

        // Schedule new notification
        let notificationId = null;
        if (notificationsReady.current) {
            notificationId = await scheduleBookingNotification(reminder);
        }

        const savedReminder = { ...reminder, notificationId };

        if (editingReminder) {
            setReminders((prev) =>
                prev.map((r) => (r.id === savedReminder.id ? savedReminder : r))
            );
        } else {
            setReminders((prev) => [...prev, savedReminder]);
        }
        setEditingReminder(null);
        setModalVisible(false);
    };

    const handleEdit = (reminder) => {
        setEditingReminder(reminder);
        setModalVisible(true);
    };

    const handleDelete = async (id) => {
        const toDelete = reminders.find((r) => r.id === id);
        if (toDelete && toDelete.notificationId) {
            await cancelBookingNotification(toDelete.notificationId);
        }
        setReminders((prev) => prev.filter((r) => r.id !== id));
    };

    const handleCloseModal = () => {
        setEditingReminder(null);
        setModalVisible(false);
    };

    // Position FAB above the bottom navigation bar
    const fabBottom = Math.max(insets.bottom, 16) + 12;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Train Reminder</Text>
                    <Text style={styles.headerSubtitle}>Your booking assistant</Text>
                </View>
                <View style={styles.headerIcon}>
                    <Ionicons name="train" size={22} color={COLORS.primary} />
                </View>
            </View>

            {/* Section Title */}
            <View style={styles.sectionHeader}>
                <Ionicons name="time-outline" size={18} color={COLORS.textSecondary} />
                <Text style={styles.sectionTitle}>Upcoming Bookings</Text>
                <View style={styles.badgeCount}>
                    <Text style={styles.badgeCountText}>{reminders.length}</Text>
                </View>
            </View>

            {/* Reminders List */}
            {sortedReminders.length > 0 ? (
                <FlatList
                    data={sortedReminders}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <ReminderCard
                            reminder={item}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    )}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: fabBottom + 70 },
                    ]}
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <EmptyState />
            )}

            {/* Floating Action Button — positioned above nav bar */}
            <TouchableOpacity
                style={[styles.fab, { bottom: fabBottom }]}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.8}
            >
                <Ionicons name="add" size={28} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Modal */}
            <ReminderModal
                visible={modalVisible}
                onClose={handleCloseModal}
                onSave={handleSave}
                editingReminder={editingReminder}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.md,
    },
    headerTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
        marginTop: 2,
    },
    headerIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.surfaceAlt,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.sm,
        gap: SPACING.xs + 2,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        flex: 1,
    },
    badgeCount: {
        backgroundColor: COLORS.primary,
        borderRadius: BORDER_RADIUS.full,
        paddingHorizontal: SPACING.sm + 2,
        paddingVertical: 2,
        minWidth: 24,
        alignItems: 'center',
    },
    badgeCountText: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: '#FFFFFF',
    },
    listContent: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
    },
    fab: {
        position: 'absolute',
        right: SPACING.lg,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.lg,
    },
});
