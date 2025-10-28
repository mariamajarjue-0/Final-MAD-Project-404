import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Animated, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';


const getMaxScores = (credits) => {
    return { quiz: 20, mid: 120, final: 120, attendance: 0 };
};


const ScoreInput = ({ label, value, onChangeText, maxMarks, onMaxChange, editableMax = false, error = false }) => (
    <View style={styles.inputRow}>
        <Text style={[styles.inputLabel, error && styles.inputLabelError]}>{label}{maxMarks ? ` (/ ${maxMarks})` : ''}</Text>
        <View style={styles.inputContainer}>
            <TextInput
                style={[styles.input, editableMax && styles.inputWithMax, error && styles.inputError]}
                value={value ?? ''} 
                onChangeText={onChangeText}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="#adb5bd"
                maxLength={6}
                selectTextOnFocus={true}
            />
            {editableMax && (
                <TextInput
                    style={[styles.maxInput, error && styles.inputError]}
                    value={maxMarks ?? ''} 
                    onChangeText={onMaxChange}
                    keyboardType="decimal-pad"
                    placeholder="Max"
                    placeholderTextColor="#adb5bd"
                    maxLength={6}
                    selectTextOnFocus={true}
                />
            )}
        </View>
    </View>
);

const CourseItem = ({ course, onDelete, onUpdate }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const [quizzesExpanded, setQuizzesExpanded] = useState(false);
    const [examsExpanded, setExamsExpanded] = useState(false);
    const [attendanceExpanded, setAttendanceExpanded] = useState(false);

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.98,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    
    const updateScoreObject = (obj, scoreProperty, maxScoreProperty, val, isMax) => {
        let updatedObj = { ...obj };
        const numericValue = parseFloat(val);
        const currentMaxScore = parseFloat(obj[maxScoreProperty]);

        if (isMax) {
           
            updatedObj[maxScoreProperty] = val;
        } else {
           
            if (!isNaN(numericValue) && !isNaN(currentMaxScore) && currentMaxScore > 0 && numericValue > currentMaxScore) {
                updatedObj[scoreProperty] = String(currentMaxScore); 
            } else {
                updatedObj[scoreProperty] = val;
            }
        }
        return updatedObj;
    };

    const handleScoreChange = (type, value, index = null, isMaxScore = false) => {
        if (value && !/^[0-9]*\.?[0-9]*$/.test(value)) {
            return;
        }

        let updatedCourse = { ...course };

        if (type === 'quiz') {
            let newQuizzes = [...updatedCourse.quizzes];
            newQuizzes[index] = updateScoreObject(
                newQuizzes[index], 'score', 'maxScore', value, isMaxScore
            );
            updatedCourse.quizzes = newQuizzes;
        } else if (type === 'midterm') {
            updatedCourse.midterm = updateScoreObject(
                updatedCourse.midterm, 'score', 'maxScore', value, isMaxScore
            );
        } else if (type === 'final') {
            updatedCourse.final = updateScoreObject(
                updatedCourse.final, 'score', 'maxScore', value, isMaxScore
            );
        } else if (type === 'attendance') {
            updatedCourse.attendance = updateScoreObject(
                updatedCourse.attendance, 'score', 'maxScore', value, isMaxScore
            );
        }

        onUpdate(updatedCourse);
    };

    const { currentGrade, completionPercentage } = useMemo(() => {
        let accumulatedMarks = 0;
        let maxPossibleMarks = 0;
        let totalScoreFields = 0; 
        let filledScoreFields = 0;

        const processScore = (scoreObj) => {
            if (scoreObj && (scoreObj.maxScore !== undefined && scoreObj.maxScore !== null)) {
                const numericMax = parseFloat(scoreObj.maxScore);

                if (!isNaN(numericMax) && numericMax > 0) {
                    totalScoreFields++; 

                    const numericScore = parseFloat(scoreObj.score);

                    const scoreForCalculation = !isNaN(numericScore) ? numericScore : 0;
                    
                    accumulatedMarks += scoreForCalculation;
                    maxPossibleMarks += numericMax;
                    if (!isNaN(numericScore)) {
                        filledScoreFields++;
                    }
                }
            }
        };
        course.quizzes.forEach(quiz => processScore(quiz));
        processScore(course.midterm);
        processScore(course.final);
        processScore(course.attendance);

        const completionPercentage = totalScoreFields > 0 ? Math.round((filledScoreFields / totalScoreFields) * 100) : 0;

        if (maxPossibleMarks === 0) {
            return { currentGrade: 'N/A', completionPercentage };
        }
        const percentage = (accumulatedMarks / maxPossibleMarks) * 100;
        return { currentGrade: `${percentage.toFixed(2)}%`, completionPercentage };
    }, [course]);

    return (
        <TouchableWithoutFeedback
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <Animated.View
                style={[
                    styles.container,
                    {
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
            >
            <View style={styles.header}>
                <Text style={styles.courseName}>{course.name} ({course.credits} Credits)</Text>
                <TouchableOpacity onPress={() => onDelete(course.id)}>
                    <Ionicons name="trash-bin-outline" size={24} color="#FF3B30" />
                </TouchableOpacity>
            </View>
            <Text style={styles.gradeText}>Current Grade: {currentGrade}</Text>
            <View style={styles.progressContainer}>
                <Text style={styles.progressLabel}>Grade Completion</Text>
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${completionPercentage}%` }]} />
                </View>
                <Text style={styles.progressText}>{completionPercentage}% Complete</Text>
            </View>

            <View style={styles.scoresContainer}>
                <TouchableOpacity style={styles.sectionHeader} onPress={() => setQuizzesExpanded(!quizzesExpanded)}>
                    <Text style={styles.sectionTitle}>Quizzes</Text>
                    <Ionicons name={quizzesExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />
                </TouchableOpacity>
                {quizzesExpanded && (
                    <View style={styles.quizGrid}>
                        {course.quizzes.map((quiz, index) => (
                            <ScoreInput
                                key={index}
                                label={`Quiz ${index + 1}`}
                                value={quiz.score}
                                onChangeText={(text) => handleScoreChange('quiz', text, index)}
                                maxMarks={quiz.maxScore}
                                onMaxChange={(text) => handleScoreChange('quiz', text, index, true)}
                                editableMax={true}
                            />
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.sectionHeader} onPress={() => setExamsExpanded(!examsExpanded)}>
                    <Text style={styles.sectionTitle}>Exams</Text>
                    <Ionicons name={examsExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />
                </TouchableOpacity>
                {examsExpanded && (
                    <>
                        <ScoreInput
                            label="Midterm Exam"
                            value={course.midterm.score}
                            onChangeText={(text) => handleScoreChange('midterm', text)}
                            maxMarks={course.midterm.maxScore}
                            onMaxChange={(text) => handleScoreChange('midterm', text, null, true)}
                            editableMax={true}
                        />
                        <ScoreInput
                            label="Final Exam"
                            value={course.final.score}
                            onChangeText={(text) => handleScoreChange('final', text)}
                            maxMarks={course.final.maxScore}
                            onMaxChange={(text) => handleScoreChange('final', text, null, true)}
                            editableMax={true}
                        />
                    </>
                )}

                <TouchableOpacity style={styles.sectionHeader} onPress={() => setAttendanceExpanded(!attendanceExpanded)}>
                    <Text style={styles.sectionTitle}>Attendance</Text>
                    <Ionicons name={attendanceExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />
                </TouchableOpacity>
                {attendanceExpanded && (
                    <ScoreInput
                        label="Attendance"
                        value={course.attendance.score}
                        onChangeText={(text) => handleScoreChange('attendance', text)}
                        maxMarks={course.attendance.maxScore}
                        onMaxChange={(text) => handleScoreChange('attendance', text, null, true)}
                        editableMax={true}
                    />
                )}
            </View>
            </Animated.View>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 18,
        marginBottom: 15,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 10,
        marginBottom: 10,
    },
    courseName: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
    },
    gradeText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    scoresContainer: {},
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        flex: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 5,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 10,
    },
    quizGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    inputRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        width: '100%',
    },
    inputLabel: {
        fontSize: 14,
        color: '#555',
    },
    input: {
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        width: 70,
        textAlign: 'center',
        fontSize: 14,
        borderWidth: 1,
        borderColor: '#e9ecef',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    inputWithMax: {
        width: 50,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    maxInput: {
        backgroundColor: '#fff',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 6,
        width: 50,
        textAlign: 'center',
        fontSize: 12,
        marginLeft: 6,
        borderWidth: 1,
        borderColor: '#dee2e6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
        elevation: 1,
    },
    progressContainer: {
        marginBottom: 15,
    },
    progressLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#495057',
        marginBottom: 5,
    },
    progressBar: {
        height: 8,
        backgroundColor: '#e9ecef',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 5,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#007AFF',
        borderRadius: 4,
    },
    progressText: {
        fontSize: 12,
        color: '#6c757d',
        textAlign: 'center',
    },
    inputLabelError: {
        color: '#dc3545',
    },
    inputError: {
        borderColor: '#dc3545',
        borderWidth: 1,
        backgroundColor: '#fff5f5',
    },
});

export default CourseItem;