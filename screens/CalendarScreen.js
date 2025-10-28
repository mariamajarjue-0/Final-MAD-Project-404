import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';

// Set locale for calendar
LocaleConfig.locales['en'] = {
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
LocaleConfig.defaultLocale = 'en';

export default function CalendarScreen({ onClose }) {
  const [reminders, setReminders] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [markedDates, setMarkedDates] = useState({});

  useEffect(() => {
    loadReminders();
  }, []);

  useEffect(() => {
    updateMarkedDates();
  }, [reminders]);

  const loadReminders = async () => {
    try {
      const data = await AsyncStorage.getItem('@reminders');
      if (data) {
        const loadedReminders = JSON.parse(data).map(r => ({ ...r, date: new Date(r.date) }));
        setReminders(loadedReminders);
      }
    } catch (e) {
      console.error('Failed to load reminders', e);
    }
  };

  const updateMarkedDates = () => {
    const dates = {};
    reminders.forEach(reminder => {
      const dateStr = reminder.date.toISOString().split('T')[0];
      if (!dates[dateStr]) {
        dates[dateStr] = { marked: true, dotColor: '#007AFF' };
      }
    });
    dates[selectedDate] = { ...dates[selectedDate], selected: true, selectedColor: '#007AFF' };
    setMarkedDates(dates);
  };

  const getRemindersForDate = (dateStr) => {
    return reminders.filter(reminder => reminder.date.toISOString().split('T')[0] === dateStr);
  };

  const selectedReminders = getRemindersForDate(selectedDate);

  const renderReminder = ({ item }) => (
    <View style={styles.reminderItem}>
      <Text style={styles.reminderText}>{item.text}</Text>
      <Text style={styles.reminderTime}>{item.date.toLocaleTimeString()}</Text>
      <Text style={styles.reminderCategory}>{item.category}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={30} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Calendar</Text>
      </View>
      <Calendar
        markedDates={markedDates}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#b6c1cd',
          selectedDayBackgroundColor: '#007AFF',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#007AFF',
          dayTextColor: '#2d4150',
          textDisabledColor: '#d9e1e8',
          dotColor: '#007AFF',
          selectedDotColor: '#ffffff',
          arrowColor: '#007AFF',
          monthTextColor: '#2d4150',
          indicatorColor: '#007AFF',
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 14,
        }}
      />
      <Text style={styles.selectedDateText}>
        Reminders for {new Date(selectedDate).toDateString()}
      </Text>
      <FlatList
        data={selectedReminders}
        keyExtractor={(item) => item.id}
        renderItem={renderReminder}
        ListEmptyComponent={<Text style={styles.emptyText}>No reminders for this date</Text>}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  closeButton: {
    marginRight: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  selectedDateText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: 10,
    color: '#333',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  reminderItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reminderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  reminderTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  reminderCategory: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
    marginTop: 5,
    textTransform: 'uppercase',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 20,
  },
});