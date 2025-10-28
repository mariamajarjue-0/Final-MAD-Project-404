import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Button, StyleSheet, KeyboardAvoidingView } from 'react-native';

const AddCourseModal = ({ visible, onClose, onAddCourse }) => {
    const [name, setName] = useState('');
    const [credits, setCredits] = useState('');
    const [nameError, setNameError] = useState('');
    const [creditsError, setCreditsError] = useState('');

    const validateName = (text) => {
        if (text.trim().length < 2) {
            setNameError('Course name must be at least 2 characters');
            return false;
        }
        if (text.trim().length > 50) {
            setNameError('Course name must be less than 50 characters');
            return false;
        }
        setNameError('');
        return true;
    };

    const validateCredits = (text) => {
        const value = parseFloat(text);
        if (isNaN(value)) {
            setCreditsError('Please enter a valid number');
            return false;
        }
        if (value <= 0) {
            setCreditsError('Credits must be greater than 0');
            return false;
        }
        if (value > 6) {
            setCreditsError('Credits cannot exceed 6');
            return false;
        }
        setCreditsError('');
        return true;
    };

    const handleAdd = () => {
        const isNameValid = validateName(name);
        const isCreditsValid = validateCredits(credits);

        if (isNameValid && isCreditsValid) {
            const creditValue = parseFloat(credits);
            onAddCourse(name.trim(), creditValue.toString());
            setName('');
            setCredits('');
            setNameError('');
            setCreditsError('');
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
            <KeyboardAvoidingView behavior="padding" style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <Text style={styles.modalTitle}>Add New Course</Text>
                    <TextInput
                        placeholder="Course Name"
                        style={[styles.input, nameError && styles.inputError]}
                        value={name}
                        onChangeText={(text) => {
                            setName(text);
                            if (nameError) validateName(text);
                        }}
                        maxLength={50}
                        autoCapitalize="words"
                    />
                    {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
                    <TextInput
                        placeholder="Credits"
                        style={[styles.input, creditsError && styles.inputError]}
                        value={credits}
                        onChangeText={(text) => {
                            setCredits(text);
                            if (creditsError) validateCredits(text);
                        }}
                        keyboardType="decimal-pad"
                        maxLength={4}
                    />
                    {creditsError ? <Text style={styles.errorText}>{creditsError}</Text> : null}
                    <View style={styles.modalButtonContainer}>
                        <Button title="Cancel" onPress={onClose} color="#6c757d" />
                        <Button title="Add Course" onPress={handleAdd} color="#007AFF" />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

// Styles remain the same
const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    modalContainer: {
        width: '90%',
        backgroundColor: 'white',
        borderRadius: 25,
        padding: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 10,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 25,
        color: '#333',
    },
    input: {
        width: '100%',
        borderColor: '#e9ecef',
        borderWidth: 1,
        padding: 15,
        marginBottom: 20,
        borderRadius: 12,
        backgroundColor: '#f8f9fa',
        fontSize: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    modalButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 10,
    },
    inputError: {
        borderColor: '#dc3545',
        borderWidth: 1,
        backgroundColor: '#fff5f5',
    },
    errorText: {
        color: '#dc3545',
        fontSize: 12,
        marginTop: 5,
        marginBottom: 10,
        textAlign: 'left',
        alignSelf: 'flex-start',
    },
});

export default AddCourseModal;