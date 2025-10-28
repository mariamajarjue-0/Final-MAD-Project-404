import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const formatTimeLeft = (date) => {
    const now = new Date();
    const secondsLeft = (date.getTime() - now.getTime()) / 1000;

    if (secondsLeft < 0) return 'Event has passed';
    if (secondsLeft < 60) return 'in less than a minute';
    
    const minutesLeft = Math.floor(secondsLeft / 60);
    if (minutesLeft < 60) return `in ${minutesLeft} minute(s)`;

    const hoursLeft = Math.floor(minutesLeft / 60);
    if (hoursLeft < 24) return `in ${hoursLeft} hour(s)`;

    const daysLeft = Math.floor(hoursLeft / 24);
    return `in ${daysLeft} day(s)`;
};

const getCategoryStyle = (category) => {
    switch (category) {
        case 'Academic':
            return {
                borderColor: '#007AFF',
                backgroundColor: '#EBF5FF',
                icon: 'school-outline',
                color: '#007AFF',
            };
        case 'Social':
            return {
                borderColor: '#34C759',
                backgroundColor: '#E5F9E7',
                icon: 'people-outline',
                color: '#34C759',
            };
        case 'Personal':
            return {
                borderColor: '#FF9500',
                backgroundColor: '#FFF5E5',
                icon: 'person-outline',
                color: '#FF9500',
            };
        case 'Health':
            return {
                borderColor: '#FF3B30',
                backgroundColor: '#FFE5E5',
                icon: 'heart-outline',
                color: '#FF3B30',
            };
        case 'Work':
            return {
                borderColor: '#5856D6',
                backgroundColor: '#E5E5FF',
                icon: 'briefcase-outline',
                color: '#5856D6',
            };
        default:
            return {
                borderColor: '#8E8E93',
                backgroundColor: '#F2F2F7',
                icon: 'time-outline',
                color: '#8E8E93',
            };
    }
};

const ReminderItem = ({ item, onDelete, onToggleNotifications, onEdit }) => {
    const [timeLeft, setTimeLeft] = useState(formatTimeLeft(item.date));

    useEffect(() => {
        const interval = setInterval(() => {
            setTimeLeft(formatTimeLeft(item.date));
        }, 30000);

        return () => clearInterval(interval);
    }, [item.date]);

    const categoryStyle = getCategoryStyle(item.category);

    return (
        <View style={[styles.listItem, {borderLeftWidth: 5, borderLeftColor: categoryStyle.borderColor}]}>
            <View style={styles.iconContainer}>
                <Ionicons name={categoryStyle.icon} size={24} color={categoryStyle.color} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.reminderText}>{item.text}</Text>
                <Text style={styles.timeText}>
                    {item.date.toLocaleString()} ({timeLeft})
                </Text>
                <View style={[styles.categoryBadge, {backgroundColor: categoryStyle.borderColor}]}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                </View>
            </View>
            <View style={styles.controlsContainer}>
                 <View style={styles.buttonsRow}>
                    <TouchableOpacity onPress={() => onEdit(item)} style={styles.button}>
                        <Ionicons name="create-outline" size={20} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.button}>
                        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    listItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    iconContainer: {
        marginRight: 12,
        width: 30,
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
    },
    reminderText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    timeText: {
        fontSize: 12,
        color: '#666',
        marginBottom: 6,
    },
    categoryBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 11,
        color: '#fff',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    controlsContainer: {
        alignItems: 'center',
        marginLeft: 10,
    },
    buttonsRow: {
        flexDirection: 'row',
        width: 60,
        justifyContent: 'space-between',
    },
    button: {
        padding: 4,
        borderRadius: 6,
        backgroundColor: '#f8f9fa',
    },
});

export default ReminderItem;