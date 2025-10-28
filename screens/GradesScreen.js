import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Button, FlatList, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native'; 

import CourseItem from '../components/CourseItem';
import AddCourseModal from '../components/AddCourseModal';
import GPACard from '../components/GPACard';

export default function GradesScreen({ navigation }) {
    const [courses, setCourses] = useState([]);
    const [isModalVisible, setModalVisible] = useState(false);
    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused) {
            loadCourses();
        }
    }, [isFocused]);

    useEffect(() => {
        loadCourses();
    }, []);

    const loadCourses = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem('@courses_v2');
            if (jsonValue != null) {
                const loadedCourses = JSON.parse(jsonValue);
                
                const normalizedCourses = loadedCourses.map(course => {
                    const creditValue = parseFloat(course.credits);
                    return {
                        ...course,
                        credits: creditValue,
                        quizzes: course.quizzes.map(quiz =>
                            typeof quiz === 'number' || quiz === null
                                ? { score: quiz, maxScore: 20 } 
                                : { ...quiz, maxScore: quiz.maxScore !== null ? quiz.maxScore : 20 }
                        ),
                        midterm: typeof course.midterm === 'number' || course.midterm === null
                            ? { score: course.midterm, maxScore: 120 }
                            : { ...course.midterm, maxScore: course.midterm.maxScore !== null ? course.midterm.maxScore : 120 },
                        final: typeof course.final === 'number' || course.final === null
                            ? { score: course.final, maxScore: 120 }
                            : { ...course.final, maxScore: course.final.maxScore !== null ? course.final.maxScore : 120 },
                        attendance: course.attendance
                            ? { ...course.attendance, maxScore: course.attendance.maxScore !== null ? course.attendance.maxScore : 0 }
                            : { score: null, maxScore: 0 }, 
                    };
                });
                setCourses(normalizedCourses);
            } else {
                setCourses([]);
            }
        } catch (e) {
            console.error("Failed to load courses.", e);
        }
    };

    const saveCourses = async (newCourses) => {
        try {
            const jsonValue = JSON.stringify(newCourses);
            await AsyncStorage.setItem('@courses_v2', jsonValue);
            setCourses([...newCourses]); // Force a new array reference to ensure re-render
        } catch (e) {
            console.error("Failed to save courses.", e);
        }
    };

    const handleAddCourse = (name, credits) => {
        const creditValue = parseFloat(credits);
        const newCourse = {
            id: Date.now().toString(),
            name,
            credits: creditValue,
            
            quizzes: Array(4).fill().map(() => ({ score: null, maxScore: 20 })),
            midterm: { score: null, maxScore: 120 },
            final: { score: null, maxScore: 120 },
            attendance: { score: null, maxScore: 0 },
        };
        saveCourses([...courses, newCourse]);
        setModalVisible(false);
    };

    const handleDeleteCourse = (courseId) => {
                    const updatedCourses = courses.filter(course => course.id !== courseId);
                    saveCourses(updatedCourses);
    };

    const checkValue =(value)=>{
      return value ? parseInt(value): 0;
    }
    const calculateGPA = () => {
        let totalPoints = 0;
        let totalCredits = 0;
        courses.forEach(course => {
            let accumulatedMarks = 0;
            let maxPossibleMarks = 0;
    


            course.quizzes.forEach(quiz => {
              accumulatedMarks += checkValue(quiz.score);
              maxPossibleMarks += checkValue(quiz.maxScore);
              });

            accumulatedMarks += checkValue(course.midterm.score);
            maxPossibleMarks += checkValue(course.midterm.maxScore);
              

            accumulatedMarks += checkValue(course.final.score);
            maxPossibleMarks += checkValue(course.final.maxScore);
            
            accumulatedMarks += checkValue(course.attendance.score);
            maxPossibleMarks += checkValue(course.attendance.maxScore);

            if (maxPossibleMarks > 0 && course.credits > 0) {
                const finalPercentage = (accumulatedMarks / maxPossibleMarks);

                let gradePoint = finalPercentage*4;
                totalPoints += gradePoint * course.credits;
                totalCredits += course.credits;
            }
        });
        if (totalCredits === 0) return 0;
        const cgpa = totalPoints / totalCredits;
        return cgpa > 4.0 ? 4.00 : cgpa.toFixed(2);
    };

    return (
        <SafeAreaView style={styles.container}>
             <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardAvoidingContainer}
            >
                <Text style={styles.title}>Grade Tracker</Text>

                <GPACard gpa={calculateGPA()} />

                <Button title="Add New Course" onPress={() => setModalVisible(true)} />

                <AddCourseModal
                    visible={isModalVisible}
                    onClose={() => setModalVisible(false)}
                    onAddCourse={handleAddCourse}
                />

                <FlatList
                    data={courses}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <CourseItem
                            course={item}
                            onDelete={handleDeleteCourse}
                            onUpdate={(updatedCourse) => {
                                const newCourses = courses.map(c => c.id === updatedCourse.id ? updatedCourse : c);
                                saveCourses(newCourses);
                            }}
                        />
                    )}
                    ListEmptyComponent={<Text style={styles.emptyText}>No courses added yet.</Text>}
                    style={styles.list}
                />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    keyboardAvoidingContainer: {
        flex: 1,
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 5,
        textAlign: 'center',
        color: '#333',
        textShadowColor: 'rgba(0, 0, 0, 0.1)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    list: {
        marginTop: 5,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
        color: '#6c757d',
        fontStyle: 'italic',
    },
});