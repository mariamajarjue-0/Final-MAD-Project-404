import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const achievements = [
  { id: 'first_session', title: 'First Steps', description: 'Complete your first study session', icon: 'school-outline', unlocked: false },
  { id: 'study_1h', title: 'Hour Champion', description: 'Study for 1 hour in total', icon: 'time-outline', unlocked: false },
  { id: 'study_10h', title: 'Dedicated Learner', description: 'Study for 10 hours in total', icon: 'timer-outline', unlocked: false },
  { id: 'gpa_3', title: 'Academic Excellence', description: 'Achieve a GPA of 3.0 or higher', icon: 'trophy-outline', unlocked: false },
  { id: 'gpa_4', title: 'Perfect Score', description: 'Achieve a perfect GPA of 4.0', icon: 'star-outline', unlocked: false },
  { id: 'courses_5', title: 'Course Master', description: 'Add 5 courses', icon: 'book-outline', unlocked: false },
  { id: 'reminders_10', title: 'Planner Pro', description: 'Create 10 reminders', icon: 'calendar-outline', unlocked: false },
];

export default function AchievementsScreen({ onClose }) {
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);

  useEffect(() => {
    loadAchievements();
    checkAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const data = await AsyncStorage.getItem('@achievements');
      if (data) {
        setUnlockedAchievements(JSON.parse(data));
      }
    } catch (e) {
      console.error('Failed to load achievements', e);
    }
  };

  const saveAchievements = async (newAchievements) => {
    try {
      await AsyncStorage.setItem('@achievements', JSON.stringify(newAchievements));
      setUnlockedAchievements(newAchievements);
    } catch (e) {
      console.error('Failed to save achievements', e);
    }
  };

  const checkAchievements = async () => {
    try {
      const sessionsData = await AsyncStorage.getItem('@studySessions');
      const coursesData = await AsyncStorage.getItem('@courses_v2');
      const remindersData = await AsyncStorage.getItem('@reminders');

      const sessions = sessionsData ? JSON.parse(sessionsData) : [];
      const courses = coursesData ? JSON.parse(coursesData) : [];
      const reminders = remindersData ? JSON.parse(remindersData) : [];

      const totalStudyTime = sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / 3600; 
      const gpa = calculateGPA(courses);

      const newUnlocked = [...unlockedAchievements];

      if (sessions.length > 0 && !newUnlocked.includes('first_session')) {
        newUnlocked.push('first_session');
      }
      if (totalStudyTime >= 1 && !newUnlocked.includes('study_1h')) {
        newUnlocked.push('study_1h');
      }
      if (totalStudyTime >= 10 && !newUnlocked.includes('study_10h')) {
        newUnlocked.push('study_10h');
      }
      if (gpa >= 3.0 && !newUnlocked.includes('gpa_3')) {
        newUnlocked.push('gpa_3');
      }
      if (gpa >= 4.0 && !newUnlocked.includes('gpa_4')) {
        newUnlocked.push('gpa_4');
      }
      if (courses.length >= 5 && !newUnlocked.includes('courses_5')) {
        newUnlocked.push('courses_5');
      }
      if (reminders.length >= 10 && !newUnlocked.includes('reminders_10')) {
        newUnlocked.push('reminders_10');
      }

      if (newUnlocked.length !== unlockedAchievements.length) {
        saveAchievements(newUnlocked);
      }
    } catch (e) {
      console.error('Failed to check achievements', e);
    }
  };

  const calculateGPA = (courses) => {
    let totalPoints = 0;
    let totalCredits = 0;
    courses.forEach(course => {
      let accumulatedMarks = 0;
      let maxPossibleMarks = 0;

      course.quizzes.forEach(quiz => {
        accumulatedMarks += parseInt(quiz.score) || 0;
        maxPossibleMarks += parseInt(quiz.maxScore) || 0;
      });

      accumulatedMarks += parseInt(course.midterm.score) || 0;
      maxPossibleMarks += parseInt(course.midterm.maxScore) || 0;

      accumulatedMarks += parseInt(course.final.score) || 0;
      maxPossibleMarks += parseInt(course.final.maxScore) || 0;

      accumulatedMarks += parseInt(course.attendance.score) || 0;
      maxPossibleMarks += parseInt(course.attendance.maxScore) || 0;

      if (maxPossibleMarks > 0 && course.credits > 0) {
        const finalPercentage = (accumulatedMarks / maxPossibleMarks);
        let gradePoint = finalPercentage * 4;
        totalPoints += gradePoint * course.credits;
        totalCredits += course.credits;
      }
    });
    if (totalCredits === 0) return 0;
    const cgpa = totalPoints / totalCredits;
    return cgpa > 4.0 ? 4.0 : cgpa;
  };

  const renderAchievement = ({ item }) => {
    const isUnlocked = unlockedAchievements.includes(item.id);
    return (
      <View style={[styles.achievementItem, isUnlocked && styles.unlockedItem]}>
        <Ionicons name={item.icon} size={40} color={isUnlocked ? '#34C759' : '#ccc'} />
        <View style={styles.achievementText}>
          <Text style={[styles.title, isUnlocked && styles.unlockedText]}>{item.title}</Text>
          <Text style={[styles.description, isUnlocked && styles.unlockedText]}>{item.description}</Text>
        </View>
        {isUnlocked && <Ionicons name="checkmark-circle" size={24} color="#34C759" />}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={30} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Achievements</Text>
      </View>
      <Text style={styles.subtitle}>Unlocked: {unlockedAchievements.length} / {achievements.length}</Text>
      <FlatList
        data={achievements}
        keyExtractor={(item) => item.id}
        renderItem={renderAchievement}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  closeButton: {
    marginRight: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  list: {
    paddingBottom: 20,
  },
  achievementItem: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  unlockedItem: {
    backgroundColor: '#E5F9E7',
    borderColor: '#34C759',
    borderWidth: 1,
  },
  achievementText: {
    flex: 1,
    marginLeft: 15,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  unlockedText: {
    color: '#34C759',
  },
});