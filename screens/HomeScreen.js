import React, { useState, useEffect, useMemo } from 'react';
import {
   View,
   StyleSheet,
   Button,
   SafeAreaView,
   Platform,
   StatusBar,
   Alert,
   TextInput,
   Picker,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Header from '../components/Header';
import AddReminderModal from '../components/AddReminderModal';
import ReminderList from '../components/ReminderList';
import TimerModal from '../components/TimeModal';


export default function HomeScreen() {
   const [reminders, setReminders] = useState([]);
   const [isModalVisible, setModalVisible] = useState(false);
   const [isTimerVisible, setTimerVisible] = useState(false);
   const [editingReminder, setEditingReminder] = useState(null);
   const [searchText, setSearchText] = useState('');
   const [filterCategory, setFilterCategory] = useState('All');

  useEffect(() => {
    loadReminders();
  }, []);

  useEffect(() => {
    saveReminders();
  }, [reminders]);


  const loadReminders = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@reminders');
      if (jsonValue !== null) {
        const loadedReminders = JSON.parse(jsonValue).map(r => ({...r, date: new Date(r.date)}));
        setReminders(loadedReminders);
      }
    } catch (e) {
      console.error("Failed to load reminders.");
    }
  };

  const saveReminders = async () => {
    try {
      const jsonValue = JSON.stringify(reminders);
      await AsyncStorage.setItem('@reminders', jsonValue);
    } catch (e) {
      console.error("Failed to save reminders.");
    }
  };

  const handleAddOrUpdateReminder = async (text, date, category, recurring = 'None') => {
    if (editingReminder) {
      // Update
      setReminders(currentReminders =>
        currentReminders.map(r =>
          r.id === editingReminder.id ? { ...r, text, date, category, recurring } : r
        )
      );
      setEditingReminder(null);
    } else {
      // Add
      const newReminder = {
        id: Math.random().toString(),
        text: text,
        date: date,
        category: category,
        recurring: recurring,
        };
      setReminders(currentReminders => [...currentReminders, newReminder]);
    }
    setModalVisible(false);
  };

  const removeReminder = async (id) => {
    setReminders(currentReminders =>
      currentReminders.filter(reminder => reminder.id !== id)
    );
  };

  const handleEdit = (reminder) => {
    setEditingReminder(reminder);
    setModalVisible(true);
  };

  const filteredReminders = useMemo(() => {
    let filtered = reminders.filter(reminder =>
      reminder.text.toLowerCase().includes(searchText.toLowerCase())
    );
    if (filterCategory !== 'All') {
      filtered = filtered.filter(reminder => reminder.category === filterCategory);
    }
    return filtered.sort((a, b) => a.date - b.date);
  }, [reminders, searchText, filterCategory]);

  return (
    <SafeAreaView style={styles.container}>
      <AddReminderModal
        visible={isModalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingReminder(null);
        }}
        onAddReminder={handleAddOrUpdateReminder}
        editingReminder={editingReminder}
      />

      <TimerModal
        visible={isTimerVisible}
        onClose={() => setTimerVisible(false)}
      />

      <Header />

      <View style={styles.buttonContainer}>
        <Button title="Add New Reminder" onPress={() => setModalVisible(true)} color="#007AFF" />
        <View style={styles.spacer} />
        <Button title="Timer" onPress={() => setTimerVisible(true)} color="#FF9500" />
      </View>

      <View style={styles.searchContainer}>
        <Picker
          selectedValue={filterCategory}
          onValueChange={setFilterCategory}
          style={styles.filterPicker}
        >
          <Picker.Item label="All Categories" value="All" />
          <Picker.Item label="Academic" value="Academic" />
          <Picker.Item label="Social" value="Social" />
          <Picker.Item label="Personal" value="Personal" />
          <Picker.Item label="Health" value="Health" />
          <Picker.Item label="Work" value="Work" />
        </Picker>
      </View>

      <ReminderList
        reminders={filteredReminders}
        onDelete={removeReminder}
        onEdit={handleEdit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingHorizontal: 20,
    backgroundColor: '#f8f9fa',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 5,
  },
  spacer: {
    width: 10,
  },
  searchContainer: {
    marginBottom: 15,
  },
  filterPicker: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
  }
});