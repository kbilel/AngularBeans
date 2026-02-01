/**
 * Beck Table Screen - Cognitive Behavioral Therapy Tool
 * 
 * The Beck Thought Record (Tableau de Beck) is a CBT tool that helps:
 * - Identify automatic negative thoughts
 * - Examine evidence for and against thoughts
 * - Develop balanced alternative perspectives
 * - Track emotional changes
 * 
 * Columns:
 * 1. Situation - Context of the event
 * 2. Emotions - Feelings and intensity (0-100%)
 * 3. Automatic Thoughts - Initial thoughts
 * 4. Evidence For - Supporting evidence
 * 5. Evidence Against - Contradicting evidence
 * 6. Alternative Thought - Balanced perspective
 * 7. Outcome - New emotions after reframing
 */

import React, { useState } from 'react';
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

// Common emotions for quick selection
const COMMON_EMOTIONS = [
  'Anxiété', 'Peur', 'Tristesse', 'Colère', 'Frustration',
  'Honte', 'Culpabilité', 'Désespoir', 'Stress', 'Panique',
];

const BeckTableScreen = () => {
  const { beckEntries, addBeckEntry, deleteBeckEntry } = useData();
  
  // Form state for new entry
  const [showForm, setShowForm] = useState(false);
  const [situation, setSituation] = useState('');
  const [emotions, setEmotions] = useState('');
  const [emotionIntensity, setEmotionIntensity] = useState(50);
  const [automaticThoughts, setAutomaticThoughts] = useState('');
  const [evidenceFor, setEvidenceFor] = useState('');
  const [evidenceAgainst, setEvidenceAgainst] = useState('');
  const [alternativeThought, setAlternativeThought] = useState('');
  const [outcome, setOutcome] = useState('');
  const [outcomeIntensity, setOutcomeIntensity] = useState(50);
  
  // View state
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setSituation('');
    setEmotions('');
    setEmotionIntensity(50);
    setAutomaticThoughts('');
    setEvidenceFor('');
    setEvidenceAgainst('');
    setAlternativeThought('');
    setOutcome('');
    setOutcomeIntensity(50);
  };

  /**
   * Validate and save new Beck entry
   */
  const handleSaveEntry = async () => {
    // Validate required fields
    if (!situation.trim()) {
      Alert.alert('Champ requis', 'Veuillez décrire la situation');
      return;
    }
    if (!emotions.trim()) {
      Alert.alert('Champ requis', 'Veuillez identifier vos émotions');
      return;
    }
    if (!automaticThoughts.trim()) {
      Alert.alert('Champ requis', 'Veuillez noter vos pensées automatiques');
      return;
    }

    const entry = {
      date: new Date().toISOString().split('T')[0],
      situation: situation.trim(),
      emotions: emotions.trim(),
      emotionIntensity,
      automaticThoughts: automaticThoughts.trim(),
      evidenceFor: evidenceFor.trim(),
      evidenceAgainst: evidenceAgainst.trim(),
      alternativeThought: alternativeThought.trim(),
      outcome: outcome.trim(),
      outcomeIntensity,
    };

    await addBeckEntry(entry);
    resetForm();
    setShowForm(false);
    Alert.alert('Succès', 'Fiche de pensée enregistrée!');
  };

  /**
   * Delete an entry
   */
  const handleDeleteEntry = (id) => {
    Alert.alert(
      'Supprimer',
      'Êtes-vous sûr de vouloir supprimer cette fiche?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteBeckEntry(id);
            setDetailModalVisible(false);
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
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
  };

  /**
   * Get color based on intensity
   */
  const getIntensityColor = (intensity) => {
    if (intensity <= 30) return '#4CAF50';
    if (intensity <= 50) return '#FFC107';
    if (intensity <= 70) return '#FF9800';
    return '#F44336';
  };

  /**
   * Render intensity slider
   */
  const renderIntensitySlider = (value, setValue, label) => (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={[styles.sliderValue, { color: getIntensityColor(value) }]}>
          {value}%
        </Text>
      </View>
      <View style={styles.sliderTrack}>
        <View 
          style={[
            styles.sliderFill, 
            { width: `${value}%`, backgroundColor: getIntensityColor(value) }
          ]} 
        />
      </View>
      <View style={styles.sliderButtons}>
        {[0, 25, 50, 75, 100].map((val) => (
          <TouchableOpacity
            key={val}
            style={[
              styles.sliderButton,
              value === val && { backgroundColor: getIntensityColor(val) },
            ]}
            onPress={() => setValue(val)}
          >
            <Text style={[
              styles.sliderButtonText,
              value === val && { color: '#fff' },
            ]}>
              {val}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  /**
   * Render emotion quick selection
   */
  const renderEmotionSelector = () => (
    <View style={styles.emotionSelector}>
      <Text style={styles.emotionSelectorLabel}>Émotions courantes:</Text>
      <View style={styles.emotionChips}>
        {COMMON_EMOTIONS.map((emotion) => (
          <TouchableOpacity
            key={emotion}
            style={[
              styles.emotionChip,
              emotions.includes(emotion) && styles.emotionChipSelected,
            ]}
            onPress={() => {
              if (emotions.includes(emotion)) {
                setEmotions(emotions.replace(emotion, '').replace(', , ', ', ').trim());
              } else {
                setEmotions(emotions ? `${emotions}, ${emotion}` : emotion);
              }
            }}
          >
            <Text style={[
              styles.emotionChipText,
              emotions.includes(emotion) && styles.emotionChipTextSelected,
            ]}>
              {emotion}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  /**
   * Render the entry form
   */
  const renderForm = () => (
    <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
      <View style={styles.formCard}>
        {/* Close button */}
        <TouchableOpacity
          style={styles.formCloseButton}
          onPress={() => {
            setShowForm(false);
            resetForm();
          }}
        >
          <Ionicons name="close" size={24} color="#718096" />
        </TouchableOpacity>

        <Text style={styles.formTitle}>Nouvelle fiche de pensée</Text>
        <Text style={styles.formSubtitle}>
          Identifiez et restructurez vos pensées négatives
        </Text>

        {/* Step 1: Situation */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text style={styles.stepTitle}>Situation</Text>
          </View>
          <Text style={styles.stepDescription}>
            Décrivez la situation qui a déclenché vos émotions
          </Text>
          <TextInput
            style={styles.textArea}
            value={situation}
            onChangeText={setSituation}
            placeholder="Ex: J'étais au travail, j'ai eu une réunion importante..."
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Step 2: Emotions */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text style={styles.stepTitle}>Émotions ressenties</Text>
          </View>
          <Text style={styles.stepDescription}>
            Identifiez les émotions que vous avez ressenties
          </Text>
          {renderEmotionSelector()}
          <TextInput
            style={styles.textInput}
            value={emotions}
            onChangeText={setEmotions}
            placeholder="Anxiété, Peur, Tristesse..."
            placeholderTextColor="#A0AEC0"
          />
          {renderIntensitySlider(emotionIntensity, setEmotionIntensity, "Intensité de l'émotion")}
        </View>

        {/* Step 3: Automatic Thoughts */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <Text style={styles.stepTitle}>Pensées automatiques</Text>
          </View>
          <Text style={styles.stepDescription}>
            Quelles pensées ont traversé votre esprit?
          </Text>
          <TextInput
            style={styles.textArea}
            value={automaticThoughts}
            onChangeText={setAutomaticThoughts}
            placeholder="Ex: Je vais échouer, tout le monde va voir que je ne suis pas compétent..."
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Step 4: Evidence For */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={[styles.stepNumber, { backgroundColor: '#FF9800' }]}>
              <Text style={styles.stepNumberText}>4</Text>
            </View>
            <Text style={styles.stepTitle}>Arguments POUR cette pensée</Text>
          </View>
          <Text style={styles.stepDescription}>
            Quels faits soutiennent cette pensée?
          </Text>
          <TextInput
            style={styles.textArea}
            value={evidenceFor}
            onChangeText={setEvidenceFor}
            placeholder="Ex: J'ai déjà fait des erreurs par le passé..."
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Step 5: Evidence Against */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={[styles.stepNumber, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.stepNumberText}>5</Text>
            </View>
            <Text style={styles.stepTitle}>Arguments CONTRE cette pensée</Text>
          </View>
          <Text style={styles.stepDescription}>
            Quels faits contredisent cette pensée?
          </Text>
          <TextInput
            style={styles.textArea}
            value={evidenceAgainst}
            onChangeText={setEvidenceAgainst}
            placeholder="Ex: J'ai aussi réussi beaucoup de choses, mes collègues m'ont félicité..."
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Step 6: Alternative Thought */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={[styles.stepNumber, { backgroundColor: '#2196F3' }]}>
              <Text style={styles.stepNumberText}>6</Text>
            </View>
            <Text style={styles.stepTitle}>Pensée alternative</Text>
          </View>
          <Text style={styles.stepDescription}>
            Formulez une pensée plus équilibrée et réaliste
          </Text>
          <TextInput
            style={styles.textArea}
            value={alternativeThought}
            onChangeText={setAlternativeThought}
            placeholder="Ex: Je peux faire des erreurs comme tout le monde, cela ne définit pas ma valeur..."
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Step 7: Outcome */}
        <View style={styles.formSection}>
          <View style={styles.stepHeader}>
            <View style={[styles.stepNumber, { backgroundColor: '#9C27B0' }]}>
              <Text style={styles.stepNumberText}>7</Text>
            </View>
            <Text style={styles.stepTitle}>Résultat</Text>
          </View>
          <Text style={styles.stepDescription}>
            Comment vous sentez-vous après cette réflexion?
          </Text>
          <TextInput
            style={styles.textArea}
            value={outcome}
            onChangeText={setOutcome}
            placeholder="Ex: Je me sens plus calme, moins anxieux..."
            placeholderTextColor="#A0AEC0"
            multiline
            textAlignVertical="top"
          />
          {renderIntensitySlider(outcomeIntensity, setOutcomeIntensity, "Nouvelle intensité émotionnelle")}
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveEntry}>
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.saveButtonText}>Enregistrer la fiche</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </View>
    </ScrollView>
  );

  /**
   * Render entry list item
   */
  const renderEntryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.entryCard}
      onPress={() => {
        setSelectedEntry(item);
        setDetailModalVisible(true);
      }}
    >
      <View style={styles.entryHeader}>
        <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
        <View style={styles.intensityBadge}>
          <View style={[
            styles.intensityDot, 
            { backgroundColor: getIntensityColor(item.emotionIntensity) }
          ]} />
          <Text style={styles.intensityText}>{item.emotionIntensity}%</Text>
          <Ionicons name="arrow-forward" size={14} color="#718096" />
          <View style={[
            styles.intensityDot, 
            { backgroundColor: getIntensityColor(item.outcomeIntensity) }
          ]} />
          <Text style={styles.intensityText}>{item.outcomeIntensity}%</Text>
        </View>
      </View>
      <Text style={styles.entryEmotions}>{item.emotions}</Text>
      <Text style={styles.entrySituation} numberOfLines={2}>
        {item.situation}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {showForm ? (
        renderForm()
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Tableau de Beck</Text>
            <Text style={styles.headerSubtitle}>
              Thérapie Cognitive Comportementale
            </Text>
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#4A90D9" />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Qu'est-ce que le tableau de Beck?</Text>
              <Text style={styles.infoText}>
                C'est un outil de la TCC (Thérapie Cognitive Comportementale) qui aide à 
                identifier les pensées négatives automatiques et à les remplacer par des 
                pensées plus équilibrées et réalistes.
              </Text>
            </View>
          </View>

          {/* Add Button */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowForm(true)}
          >
            <Ionicons name="add-circle" size={24} color="#fff" />
            <Text style={styles.addButtonText}>Nouvelle fiche de pensée</Text>
          </TouchableOpacity>

          {/* Entry List */}
          <View style={styles.listSection}>
            <Text style={styles.listTitle}>
              Historique ({beckEntries.length} fiches)
            </Text>
            {beckEntries.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-text-outline" size={48} color="#CBD5E0" />
                <Text style={styles.emptyText}>Aucune fiche enregistrée</Text>
                <Text style={styles.emptySubtext}>
                  Commencez à identifier vos pensées automatiques
                </Text>
              </View>
            ) : (
              <FlatList
                data={beckEntries}
                renderItem={renderEntryItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            )}
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      )}

      {/* Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={detailModalVisible}
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedEntry && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalDate}>{formatDate(selectedEntry.date)}</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setDetailModalVisible(false)}
                  >
                    <Ionicons name="close" size={24} color="#718096" />
                  </TouchableOpacity>
                </View>

                {/* Emotions */}
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Émotions</Text>
                  <Text style={styles.detailText}>{selectedEntry.emotions}</Text>
                  <View style={styles.intensityRow}>
                    <Text style={styles.intensityLabel}>Intensité:</Text>
                    <View style={[
                      styles.intensityPill,
                      { backgroundColor: getIntensityColor(selectedEntry.emotionIntensity) }
                    ]}>
                      <Text style={styles.intensityPillText}>
                        {selectedEntry.emotionIntensity}%
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Situation */}
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Situation</Text>
                  <Text style={styles.detailText}>{selectedEntry.situation}</Text>
                </View>

                {/* Automatic Thoughts */}
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Pensées automatiques</Text>
                  <Text style={styles.detailText}>{selectedEntry.automaticThoughts}</Text>
                </View>

                {/* Evidence For */}
                {selectedEntry.evidenceFor && (
                  <View style={[styles.detailSection, styles.evidenceFor]}>
                    <Text style={styles.detailLabel}>Arguments POUR</Text>
                    <Text style={styles.detailText}>{selectedEntry.evidenceFor}</Text>
                  </View>
                )}

                {/* Evidence Against */}
                {selectedEntry.evidenceAgainst && (
                  <View style={[styles.detailSection, styles.evidenceAgainst]}>
                    <Text style={styles.detailLabel}>Arguments CONTRE</Text>
                    <Text style={styles.detailText}>{selectedEntry.evidenceAgainst}</Text>
                  </View>
                )}

                {/* Alternative Thought */}
                {selectedEntry.alternativeThought && (
                  <View style={[styles.detailSection, styles.alternative]}>
                    <Text style={styles.detailLabel}>Pensée alternative</Text>
                    <Text style={styles.detailText}>{selectedEntry.alternativeThought}</Text>
                  </View>
                )}

                {/* Outcome */}
                {selectedEntry.outcome && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Résultat</Text>
                    <Text style={styles.detailText}>{selectedEntry.outcome}</Text>
                    <View style={styles.intensityRow}>
                      <Text style={styles.intensityLabel}>Nouvelle intensité:</Text>
                      <View style={[
                        styles.intensityPill,
                        { backgroundColor: getIntensityColor(selectedEntry.outcomeIntensity) }
                      ]}>
                        <Text style={styles.intensityPillText}>
                          {selectedEntry.outcomeIntensity}%
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Delete Button */}
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteEntry(selectedEntry.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#F44336" />
                  <Text style={styles.deleteButtonText}>Supprimer cette fiche</Text>
                </TouchableOpacity>
              </ScrollView>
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#E6F0FA',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 20,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  listSection: {
    paddingHorizontal: 20,
  },
  listTitle: {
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
  },
  entryCard: {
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
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryDate: {
    fontSize: 12,
    color: '#718096',
  },
  intensityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  intensityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 4,
  },
  intensityText: {
    fontSize: 12,
    color: '#718096',
  },
  entryEmotions: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 4,
  },
  entrySituation: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
  // Form styles
  formScroll: {
    flex: 1,
  },
  formCard: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 16,
    padding: 20,
    paddingTop: 50,
  },
  formCloseButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 24,
  },
  formSection: {
    marginBottom: 24,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4A90D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
  },
  stepDescription: {
    fontSize: 13,
    color: '#718096',
    marginBottom: 12,
    marginLeft: 38,
  },
  textInput: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
  },
  textArea: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  emotionSelector: {
    marginBottom: 12,
  },
  emotionSelectorLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 8,
  },
  emotionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emotionChip: {
    backgroundColor: '#F7FAFC',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  emotionChipSelected: {
    backgroundColor: '#4A90D9',
  },
  emotionChipText: {
    fontSize: 13,
    color: '#718096',
  },
  emotionChipTextSelected: {
    color: '#fff',
  },
  sliderContainer: {
    marginTop: 16,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sliderLabel: {
    fontSize: 13,
    color: '#718096',
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  sliderTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginBottom: 12,
  },
  sliderFill: {
    height: 8,
    borderRadius: 4,
  },
  sliderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F7FAFC',
  },
  sliderButtonText: {
    fontSize: 13,
    color: '#718096',
    fontWeight: '500',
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
  // Modal styles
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
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalDate: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
  },
  closeButton: {
    padding: 4,
  },
  detailSection: {
    marginBottom: 20,
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4A90D9',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  detailText: {
    fontSize: 15,
    color: '#2D3748',
    lineHeight: 22,
  },
  evidenceFor: {
    backgroundColor: '#FFF3E0',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  evidenceAgainst: {
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  alternative: {
    backgroundColor: '#E3F2FD',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  intensityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  intensityLabel: {
    fontSize: 13,
    color: '#718096',
    marginRight: 8,
  },
  intensityPill: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  intensityPillText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    marginTop: 8,
  },
  deleteButtonText: {
    color: '#F44336',
    fontSize: 14,
    marginLeft: 8,
  },
});

export default BeckTableScreen;
