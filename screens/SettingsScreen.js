import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Button, Alert, TouchableOpacity, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import AchievementsScreen from './AchievementsScreen';
import CalendarScreen from './CalendarScreen';

export default function SettingsScreen() {
   const [isExporting, setIsExporting] = useState(false);
   const [isAchievementsVisible, setAchievementsVisible] = useState(false);
   const [isCalendarVisible, setCalendarVisible] = useState(false);

  const clearAllData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your courses, grades, and reminders. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Data",
          style: "destructive",
          onPress: () => {
            AsyncStorage.clear();
            Alert.alert("Data Cleared", "All data has been cleared. Please restart the app.");
          }
        }
      ]
    );
  };

  const exportData = async () => {
    setIsExporting(true);
    try {
      const courses = await AsyncStorage.getItem('@courses_v2');
      const reminders = await AsyncStorage.getItem('@reminders');

      const exportData = {
        courses: courses ? JSON.parse(courses) : [],
        reminders: reminders ? JSON.parse(reminders) : [],
        exportDate: new Date().toISOString(),
        version: "1.0"
      };

      const dataString = JSON.stringify(exportData, null, 2);

      // Check if Sharing is available
      if (Sharing && await Sharing.isAvailableAsync()) {
        // Create a temporary file to share
        const filename = `campus-app-data-${new Date().toISOString().split('T')[0]}.json`;
        const fileUri = `${FileSystem.documentDirectory}${filename}`;

        await FileSystem.writeAsStringAsync(fileUri, dataString);

        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Export Campus App Data',
        });
      } else {
        // Fallback: show data in alert
        Alert.alert("Export Data", dataString.substring(0, 500) + "...", [
          { text: "OK", onPress: () => {
            Alert.alert("Data Ready", "Data is displayed above. You can copy it manually from the alert.");
          }}
        ]);
      }
    } catch (error) {
      console.error("Export error:", error);
      Alert.alert("Export Failed", `There was an error exporting your data: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const showAbout = () => {
    Alert.alert(
      "About Campus App",
      "Campus App v1.0\n\nA comprehensive student companion app for managing grades, reminders, and academic progress.\n\nFeatures:\n• Grade tracking with CGPA calculation\n• Smart reminders with categories\n• Progress indicators\n• Data export functionality",
      [{ text: "OK" }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingText}>Export App Data</Text>
          <Text style={styles.settingDescription}>Share your courses and reminders data</Text>
        </View>
        <Button
          title={isExporting ? "Exporting..." : "Export"}
          onPress={exportData}
          color="#007AFF"
          disabled={isExporting}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingText}>Achievements</Text>
          <Text style={styles.settingDescription}>View your unlocked achievements</Text>
        </View>
        <Button title="View" onPress={() => setAchievementsVisible(true)} color="#FF9500" />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingText}>Calendar View</Text>
          <Text style={styles.settingDescription}>View reminders on calendar</Text>
        </View>
        <Button title="Open" onPress={() => setCalendarVisible(true)} color="#007AFF" />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingText}>About App</Text>
          <Text style={styles.settingDescription}>Version info and features</Text>
        </View>
        <Button title="Info" onPress={showAbout} color="#34C759" />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingText}>Clear All App Data</Text>
          <Text style={styles.settingDescription}>Permanently delete all data</Text>
        </View>
        <Button title="Clear Data" onPress={clearAllData} color="#FF3B30" />
      </View>

      <Modal visible={isAchievementsVisible} animationType="slide">
        <AchievementsScreen onClose={() => setAchievementsVisible(false)} />
      </Modal>

      <Modal visible={isCalendarVisible} animationType="slide">
        <CalendarScreen onClose={() => setCalendarVisible(false)} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    color: '#333',
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 15,
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
  },
});