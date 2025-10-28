import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const GPACard = ({ gpa }) => {
    const getGpaColor = () => {
        const gpaValue = parseFloat(gpa);
        if (gpaValue >= 3.5) return '#34C759'; // Green
        if (gpaValue >= 2.5) return '#FF9500'; // Orange
        if (gpaValue >= 2.0) return '#FFCC00'; // Yellow
        return '#FF3B30'; // Red
    };

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.label}>Overall CGPA</Text>
                <Text style={[styles.gpaText, { color: getGpaColor() }]}>{gpa}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 5,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        width: '100%',
        marginBottom: 2,
    },
    label: {
        fontSize: 16,
        color: '#666',
        fontWeight: '600',
    },
    gpaText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 2,
    },
});

export default GPACard;