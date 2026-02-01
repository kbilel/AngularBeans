/**
 * Calendar Screen - Monthly view of doses
 * Displays a calendar with dose information for each day
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';

// Configure French locale
LocaleConfig.locales['fr'] = {
  monthNames: [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ],
  monthNamesShort: [
    'Jan.', 'Fév.', 'Mar.', 'Avr.', 'Mai', 'Juin',
    'Juil.', 'Août', 'Sep.', 'Oct.', 'Nov.', 'Déc.'
  ],
  dayNames: [
    'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'
  ],
  dayNamesShort: ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'],
  today: "Aujourd'hui"
};
LocaleConfig.defaultLocale = 'fr';

const CalendarScreen = () => {
  const { doses, notes, getDose, getNote, updateDose, updateNote, getToday } = useData();
  
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editDose, setEditDose] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editMood, setEditMood] = useState(3);

  /**
   * Generate marked dates for the calendar
   * Colors indicate dose levels
   */
  const markedDates = useMemo(() => {
    const marks = {};
    
    Object.entries(doses).forEach(([date, data]) => {
      const amount = data.amount;
      let color = '#4CAF50'; // Green for low doses
      
      if (amount > 1) color = '#FFC107'; // Yellow for medium
      if (amount > 2) color = '#FF9800'; // Orange for higher
      if (amount > 3) color = '#F44336'; // Red for high
      
      marks[date] = {
        selected: true,
        selectedColor: color,
        dotColor: notes[date] ? '#2196F3' : undefined,
        marked: !!notes[date],
      };
    });

    // Mark selected date
    if (selectedDate) {
      marks[selectedDate] = {
        ...marks[selectedDate],
        selected: true,
        selectedColor: marks[selectedDate]?.selectedColor || '#4A90D9',
      };
    }

    return marks;
  }, [doses, notes, selectedDate]);

  /**
   * Handle day press on calendar
   */
  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    
    const doseData = getDose(day.dateString);
    const noteData = getNote(day.dateString);
    
    setEditDose(doseData ? doseData.amount.toString() : '');
    setEditNote(noteData ? noteData.content : '');
    setEditMood(noteData ? noteData.mood : 3);
    
    setModalVisible(true);
  };

  /**
   * Save dose and note for selected date
   */
  const handleSave = async () => {
    if (editDose) {
      const amount = parseFloat(editDose);
      if (isNaN(amount) || amount < 0) {
        Alert.alert('Erreur', 'Veuillez entrer une dose valide');
        return;
      }
      await updateDose(selectedDate, amount);
    }
    
    if (editNote) {
      await updateNote(selectedDate, editNote, editMood);
    }
    
    setModalVisible(false);
    Alert.alert('Succès', 'Données enregistrées');
  };

  /**
   * Format date for display
   */
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
  };

  /**
   * Render mood selector
   */
  const renderMoodSelector = () => {
    const moods = [
      { value: 1, emoji: '😢', label: 'Très mal' },
      { value: 2, emoji: '😕', label: 'Mal' },
      { value: 3, emoji: '😐', label: 'Moyen' },
      { value: 4, emoji: '🙂', label: 'Bien' },
      { value: 5, emoji: '😊', label: 'Très bien' },
    ];

    return (
      <View style={styles.moodContainer}>
        <Text style={styles.moodLabel}>Humeur du jour</Text>
        <View style={styles.moodButtons}>
          {moods.map((mood) => (
            <TouchableOpacity
              key={mood.value}
              style={[
                styles.moodButton,
                editMood === mood.value && styles.moodButtonSelected,
              ]}
              onPress={() => setEditMood(mood.value)}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  /**
   * Calculate monthly statistics
   */
  const calculateMonthStats = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    let monthDoses = [];
    Object.entries(doses).forEach(([date, data]) => {
      const d = new Date(date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        monthDoses.push(data.amount);
      }
    });

    if (monthDoses.length === 0) return { avg: 0, total: 0, days: 0 };
    
    const sum = monthDoses.reduce((a, b) => a + b, 0);
    return {
      avg: (sum / monthDoses.length).toFixed(2),
      total: sum.toFixed(2),
      days: monthDoses.length,
    };
  };

  const monthStats = calculateMonthStats();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Calendrier</Text>
          <Text style={styles.headerSubtitle}>Historique de vos doses</Text>
        </View>

        {/* Legend */}
        <View style={styles.legendCard}>
          <Text style={styles.legendTitle}>Légende des couleurs</Text>
          <View style={styles.legendItems}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.legendText}>≤ 1 mg</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FFC107' }]} />
              <Text style={styles.legendText}>1-2 mg</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
              <Text style={styles.legendText}>2-3 mg</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
              <Text style={styles.legendText}>> 3 mg</Text>
            </View>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#2196F3' }]} />
            <Text style={styles.legendText}>Note ajoutée</Text>
          </View>
        </View>

        {/* Calendar */}
        <View style={styles.calendarCard}>
          <Calendar
            markedDates={markedDates}
            onDayPress={handleDayPress}
            maxDate={getToday()}
            theme={{
              backgroundColor: '#ffffff',
              calendarBackground: '#ffffff',
              textSectionTitleColor: '#718096',
              selectedDayBackgroundColor: '#4A90D9',
              selectedDayTextColor: '#ffffff',
              todayTextColor: '#4A90D9',
              dayTextColor: '#2D3748',
              textDisabledColor: '#CBD5E0',
              arrowColor: '#4A90D9',
              monthTextColor: '#2D3748',
              textMonthFontWeight: 'bold',
              textDayFontSize: 16,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 14,
            }}
          />
        </View>

        {/* Month Statistics */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Ce mois-ci</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{monthStats.days}</Text>
              <Text style={styles.statLabel}>Jours</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{monthStats.avg}</Text>
              <Text style={styles.statLabel}>Moy. mg/jour</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{monthStats.total}</Text>
              <Text style={styles.statLabel}>Total mg</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{formatDate(selectedDate)}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#718096" />
              </TouchableOpacity>
            </View>

            {/* Dose Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Dose (mg)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.modalInput}
                  value={editDose}
                  onChangeText={setEditDose}
                  placeholder="0.00"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                />
                <Text style={styles.inputUnit}>mg</Text>
              </View>
            </View>

            {/* Mood Selector */}
            {renderMoodSelector()}

            {/* Note Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Note du jour</Text>
              <TextInput
                style={styles.noteInput}
                value={editNote}
                onChangeText={setEditNote}
                placeholder="Comment vous êtes-vous senti aujourd'hui?"
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#718096',
  },
  legendCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 12,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#718096',
  },
  calendarCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90D9',
  },
  statLabel: {
    fontSize: 11,
    color: '#718096',
    marginTop: 4,
  },
  bottomSpacer: {
    height: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    textTransform: 'capitalize',
  },
  closeButton: {
    padding: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3748',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  modalInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#2D3748',
    paddingVertical: 14,
  },
  inputUnit: {
    fontSize: 16,
    color: '#718096',
  },
  noteInput: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
    minHeight: 100,
  },
  moodContainer: {
    marginBottom: 20,
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3748',
    marginBottom: 12,
  },
  moodButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F7FAFC',
  },
  moodButtonSelected: {
    backgroundColor: '#E6F0FA',
    borderWidth: 2,
    borderColor: '#4A90D9',
  },
  moodEmoji: {
    fontSize: 28,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default CalendarScreen;
