import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, Button, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function TimerModal({ visible, onClose }) {
   const [secondsLeft, setSecondsLeft] = useState(0);
   const [inputHours, setInputHours] = useState('');
   const [inputMinutes, setInputMinutes] = useState('');
   const [inputSeconds, setInputSeconds] = useState('');
   const [isRunning, setIsRunning] = useState(false);
   const [sessionStart, setSessionStart] = useState(null);

  useEffect(() => {
    let interval;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
        setIsRunning(false);
        saveStudySession();
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  const handleStart = () => {
    const hours = parseInt(inputHours) || 0;
    const minutes = parseInt(inputMinutes) || 0;
    const seconds = parseInt(inputSeconds) || 0;
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;

    if (totalSeconds > 0) {
      setSecondsLeft(totalSeconds);
      setIsRunning(true);
      setSessionStart(new Date());
    }
  };

  const saveStudySession = async () => {
    if (!sessionStart) return;
    const duration = (new Date() - sessionStart) / 1000; // in seconds
    const session = {
      id: Date.now().toString(),
      startTime: sessionStart.toISOString(),
      duration: duration,
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    };

    try {
      const existingSessions = await AsyncStorage.getItem('@studySessions');
      const sessions = existingSessions ? JSON.parse(existingSessions) : [];
      sessions.push(session);
      await AsyncStorage.setItem('@studySessions', JSON.stringify(sessions));
      Alert.alert('Study Session Saved!', `You studied for ${Math.floor(duration / 60)} minutes.`);
    } catch (e) {
      console.error('Failed to save study session', e);
    }
    setSessionStart(null);
  };
  
  const handlePause = () => {
    setIsRunning(false);
  };

  const handleResume = () => {
    setIsRunning(true);
  }

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(0);
    setInputSeconds('');
    setInputMinutes('');
    setInputHours('');
  };

  const formatTime = () => {
    const hours = Math.floor(secondsLeft/ (60*60));
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close-circle-outline" size={32} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Study Timer</Text>
        <View style={styles.presetContainer}>
          <Text style={styles.presetTitle}>Quick Start:</Text>
          <View style={styles.presetButtons}>
            <TouchableOpacity style={styles.presetButton} onPress={() => { setInputMinutes('25'); setInputSeconds(''); setInputHours(''); }}>
              <Text style={styles.presetText}>25 min</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.presetButton} onPress={() => { setInputMinutes('5'); setInputSeconds(''); setInputHours(''); }}>
              <Text style={styles.presetText}>5 min</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.presetButton} onPress={() => { setInputMinutes('15'); setInputSeconds(''); setInputHours(''); }}>
              <Text style={styles.presetText}>15 min</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.buttonRow}>
        <TextInput
          style={styles.input}
          placeholder="HH"
          keyboardType="numeric"
          value={inputHours}
          onChangeText={setInputHours}
        />:<TextInput
          style={styles.input}
          placeholder="MM"
          keyboardType="numeric"
          value={inputMinutes}
          onChangeText={setInputMinutes}
        />:
        <TextInput
          style={styles.input}
          placeholder="SS"
          keyboardType="numeric"
          value={inputSeconds}
          onChangeText={setInputSeconds}
        />
        </View>
        <View style={styles.buttonRow}>
          {!isRunning && secondsLeft === 0 && <Button title="Start" onPress={handleStart} color="#007AFF" />}
          {isRunning && <Button title="Pause" onPress={handlePause} color="#FF9500" />}
          {!isRunning && secondsLeft > 0 && <Button title="Resume" onPress={handleResume} color="#34C759" />}
          <Button title="Reset" onPress={handleReset} color="red" />
        </View>
        <Text style={styles.timerText}>
          {formatTime()}
        </Text>
        <Text style={styles.statusText}>{isRunning ? "Focus Time!" : (secondsLeft === 0 ? "Set a timer to begin" : "Paused")}</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  closeButton: {
      position: 'absolute',
      top: 50,
      right: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    width: '20%',
    textAlign: 'center',
    marginBottom: 20,
    borderRadius: 10,
    fontSize: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  timerText: {
    fontSize: 60,
    fontWeight: 'bold',
    marginBottom: 10,
    fontVariant: ['tabular-nums']
  },
  statusText: {
      fontSize: 18,
      color: '#666',
  },
  presetContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  presetTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  presetButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  presetButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  presetText: {
    color: '#fff',
    fontWeight: '600',
  },
});