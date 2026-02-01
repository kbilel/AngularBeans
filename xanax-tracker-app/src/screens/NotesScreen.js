/**
 * Notes Screen - Journal for daily thoughts and feelings
 * Allows users to document their experience during Xanax tapering
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';

const NotesScreen = () => {
  const { notes, updateNote, deleteNote, getDose, getToday } = useData();
  
  const today = getToday();
  
  const [todayNote, setTodayNote] = useState(notes[today]?.content || '');
  const [todayMood, setTodayMood] = useState(notes[today]?.mood || 3);
  const [selectedNote, setSelectedNote] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Mood options
  const moods = [
    { value: 1, emoji: '😢', label: 'Très mal', color: '#F44336' },
    { value: 2, emoji: '😕', label: 'Mal', color: '#FF9800' },
    { value: 3, emoji: '😐', label: 'Moyen', color: '#FFC107' },
    { value: 4, emoji: '🙂', label: 'Bien', color: '#8BC34A' },
    { value: 5, emoji: '😊', label: 'Très bien', color: '#4CAF50' },
  ];

  /**
   * Sort notes by date (most recent first)
   */
  const sortedNotes = useMemo(() => {
    return Object.entries(notes)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [notes]);

  /**
   * Save today's note
   */
  const handleSaveNote = async () => {
    if (!todayNote.trim()) {
      Alert.alert('Attention', 'Veuillez écrire une note avant d\'enregistrer');
      return;
    }
    
    await updateNote(today, todayNote, todayMood);
    Alert.alert('Succès', 'Note enregistrée avec succès!');
  };

  /**
   * Delete a note
   */
  const handleDeleteNote = (date) => {
    Alert.alert(
      'Supprimer la note',
      'Êtes-vous sûr de vouloir supprimer cette note?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteNote(date);
            setModalVisible(false);
          },
        },
      ]
    );
  };

  /**
   * Format date for display
   */
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    return date.toLocaleDateString('fr-FR', options);
  };

  /**
   * Get mood emoji by value
   */
  const getMoodEmoji = (moodValue) => {
    const mood = moods.find(m => m.value === moodValue);
    return mood ? mood.emoji : '😐';
  };

  /**
   * Get mood color by value
   */
  const getMoodColor = (moodValue) => {
    const mood = moods.find(m => m.value === moodValue);
    return mood ? mood.color : '#FFC107';
  };

  /**
   * Open note detail modal
   */
  const openNoteDetail = (note) => {
    setSelectedNote(note);
    setModalVisible(true);
  };

  /**
   * Render mood selector
   */
  const renderMoodSelector = () => (
    <View style={styles.moodSelector}>
      <Text style={styles.moodLabel}>Comment vous sentez-vous?</Text>
      <View style={styles.moodButtons}>
        {moods.map((mood) => (
          <TouchableOpacity
            key={mood.value}
            style={[
              styles.moodButton,
              todayMood === mood.value && styles.moodButtonSelected,
              todayMood === mood.value && { borderColor: mood.color },
            ]}
            onPress={() => setTodayMood(mood.value)}
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text style={[
              styles.moodText,
              todayMood === mood.value && { color: mood.color },
            ]}>
              {mood.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  /**
   * Render a note item in the list
   */
  const renderNoteItem = ({ item }) => {
    const dose = getDose(item.date);
    
    return (
      <TouchableOpacity
        style={styles.noteItem}
        onPress={() => openNoteDetail(item)}
      >
        <View style={styles.noteHeader}>
          <View style={styles.noteDateContainer}>
            <Text style={styles.noteDate}>{formatDate(item.date)}</Text>
            {dose && (
              <View style={styles.doseBadge}>
                <Ionicons name="medical" size={12} color="#4A90D9" />
                <Text style={styles.doseText}>{dose.amount} mg</Text>
              </View>
            )}
          </View>
          <View style={[styles.moodIndicator, { backgroundColor: getMoodColor(item.mood) }]}>
            <Text style={styles.moodIndicatorEmoji}>{getMoodEmoji(item.mood)}</Text>
          </View>
        </View>
        <Text style={styles.notePreview} numberOfLines={2}>
          {item.content}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Journal</Text>
          <Text style={styles.headerSubtitle}>Notez vos sensations quotidiennes</Text>
        </View>

        {/* Today's Note Card */}
        <View style={styles.todayCard}>
          <View style={styles.todayHeader}>
            <Ionicons name="create" size={24} color="#4A90D9" />
            <Text style={styles.todayTitle}>Aujourd'hui</Text>
          </View>
          <Text style={styles.todayDate}>{formatDate(today)}</Text>

          {/* Mood Selector */}
          {renderMoodSelector()}

          {/* Note Input */}
          <TextInput
            style={styles.noteInput}
            value={todayNote}
            onChangeText={setTodayNote}
            placeholder="Décrivez comment vous vous sentez aujourd'hui...

• Symptômes physiques
• État émotionnel
• Qualité du sommeil
• Difficultés rencontrées
• Progrès observés"
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />

          {/* Save Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveNote}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>Enregistrer la note</Text>
          </TouchableOpacity>
        </View>

        {/* Notes History */}
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Historique des notes</Text>
          {sortedNotes.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color="#CBD5E0" />
              <Text style={styles.emptyText}>Aucune note pour le moment</Text>
              <Text style={styles.emptySubtext}>
                Commencez à documenter votre parcours de sevrage
              </Text>
            </View>
          ) : (
            <FlatList
              data={sortedNotes}
              renderItem={renderNoteItem}
              keyExtractor={(item) => item.date}
              scrollEnabled={false}
            />
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Note Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedNote && (
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalDate}>{formatDate(selectedNote.date)}</Text>
                    <View style={styles.modalMood}>
                      <Text style={styles.modalMoodEmoji}>
                        {getMoodEmoji(selectedNote.mood)}
                      </Text>
                      <Text style={styles.modalMoodText}>
                        {moods.find(m => m.value === selectedNote.mood)?.label}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Ionicons name="close" size={24} color="#718096" />
                  </TouchableOpacity>
                </View>

                {getDose(selectedNote.date) && (
                  <View style={styles.modalDose}>
                    <Ionicons name="medical" size={18} color="#4A90D9" />
                    <Text style={styles.modalDoseText}>
                      Dose du jour: {getDose(selectedNote.date).amount} mg
                    </Text>
                  </View>
                )}

                <ScrollView style={styles.modalNoteContent}>
                  <Text style={styles.modalNoteText}>{selectedNote.content}</Text>
                </ScrollView>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteNote(selectedNote.date)}
                >
                  <Ionicons name="trash-outline" size={20} color="#F44336" />
                  <Text style={styles.deleteButtonText}>Supprimer cette note</Text>
                </TouchableOpacity>
              </>
            )}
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
  todayCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  todayTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D3748',
    marginLeft: 10,
  },
  todayDate: {
    fontSize: 14,
    color: '#718096',
    marginLeft: 34,
    marginBottom: 16,
    textTransform: 'capitalize',
  },
  moodSelector: {
    marginBottom: 16,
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
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#F7FAFC',
    borderWidth: 2,
    borderColor: 'transparent',
    flex: 1,
    marginHorizontal: 2,
  },
  moodButtonSelected: {
    backgroundColor: '#fff',
    borderWidth: 2,
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodText: {
    fontSize: 10,
    color: '#718096',
  },
  noteInput: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
    minHeight: 180,
    marginBottom: 16,
    lineHeight: 24,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  historySection: {
    paddingHorizontal: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#718096',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#A0AEC0',
    marginTop: 4,
    textAlign: 'center',
  },
  noteItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  noteDateContainer: {
    flex: 1,
  },
  noteDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    textTransform: 'capitalize',
  },
  doseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  doseText: {
    fontSize: 12,
    color: '#4A90D9',
    marginLeft: 4,
  },
  moodIndicator: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodIndicatorEmoji: {
    fontSize: 18,
  },
  notePreview: {
    fontSize: 14,
    color: '#718096',
    lineHeight: 20,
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalDate: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  modalMood: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalMoodEmoji: {
    fontSize: 20,
    marginRight: 6,
  },
  modalMoodText: {
    fontSize: 14,
    color: '#718096',
  },
  closeButton: {
    padding: 4,
  },
  modalDose: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F0FA',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  modalDoseText: {
    fontSize: 14,
    color: '#4A90D9',
    marginLeft: 8,
    fontWeight: '500',
  },
  modalNoteContent: {
    maxHeight: 300,
    marginBottom: 20,
  },
  modalNoteText: {
    fontSize: 16,
    color: '#2D3748',
    lineHeight: 26,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  deleteButtonText: {
    color: '#F44336',
    fontSize: 14,
    marginLeft: 8,
  },
});

export default NotesScreen;
