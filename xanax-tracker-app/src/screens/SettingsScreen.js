/**
 * Settings Screen - App configuration and data management
 * Handles export/import of data and app settings
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';
import { clearAllData } from '../utils/storage';

const SettingsScreen = () => {
  const { 
    settings, 
    updateSettings, 
    handleExport, 
    handleImport,
    doses,
    notes,
    beckEntries,
  } = useData();
  
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [prescription, setPrescription] = useState(settings.currentPrescription || '');
  const [targetDose, setTargetDose] = useState(settings.targetDose?.toString() || '0');

  /**
   * Handle data export
   */
  const onExport = async () => {
    setIsExporting(true);
    try {
      const result = await handleExport();
      if (result.success) {
        Alert.alert('Succès', result.message);
      } else {
        Alert.alert('Erreur', result.message);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur est survenue lors de l\'export');
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Handle data import
   */
  const onImport = async () => {
    Alert.alert(
      'Importer des données',
      'Cette action remplacera vos données actuelles par celles du fichier importé. Voulez-vous continuer?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Importer',
          onPress: async () => {
            setIsImporting(true);
            try {
              const result = await handleImport();
              if (result.success) {
                Alert.alert('Succès', result.message);
              } else {
                Alert.alert('Information', result.message);
              }
            } catch (error) {
              Alert.alert('Erreur', 'Une erreur est survenue lors de l\'import');
            } finally {
              setIsImporting(false);
            }
          },
        },
      ]
    );
  };

  /**
   * Handle data reset
   */
  const onReset = () => {
    Alert.alert(
      'Réinitialiser les données',
      '⚠️ ATTENTION: Cette action supprimera TOUTES vos données de façon permanente. Cette action est irréversible!\n\nÊtes-vous absolument sûr?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer tout',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert('Terminé', 'Toutes les données ont été supprimées. Redémarrez l\'application.');
          },
        },
      ]
    );
  };

  /**
   * Save settings
   */
  const onSaveSettings = async () => {
    await updateSettings({
      currentPrescription: prescription,
      targetDose: parseFloat(targetDose) || 0,
    });
    Alert.alert('Succès', 'Paramètres enregistrés');
  };

  /**
   * Calculate storage statistics
   */
  const getStats = () => {
    const dosesCount = Object.keys(doses).length;
    const notesCount = Object.keys(notes).length;
    const beckCount = beckEntries.length;
    
    return {
      doses: dosesCount,
      notes: notesCount,
      beck: beckCount,
      total: dosesCount + notesCount + beckCount,
    };
  };

  const stats = getStats();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Paramètres</Text>
          <Text style={styles.headerSubtitle}>Configuration et sauvegarde</Text>
        </View>

        {/* Data Statistics Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="analytics" size={24} color="#4A90D9" />
            <Text style={styles.cardTitle}>Vos données</Text>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Ionicons name="medical" size={24} color="#4CAF50" />
              <Text style={styles.statValue}>{stats.doses}</Text>
              <Text style={styles.statLabel}>Doses</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="document-text" size={24} color="#FF9800" />
              <Text style={styles.statValue}>{stats.notes}</Text>
              <Text style={styles.statLabel}>Notes</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="brain" size={24} color="#9C27B0" />
              <Text style={styles.statValue}>{stats.beck}</Text>
              <Text style={styles.statLabel}>Fiches Beck</Text>
            </View>
          </View>
        </View>

        {/* Export/Import Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cloud" size={24} color="#4A90D9" />
            <Text style={styles.cardTitle}>Sauvegarde & Restauration</Text>
          </View>
          
          <Text style={styles.cardDescription}>
            Exportez vos données pour les sauvegarder ou les transférer vers un autre appareil.
          </Text>

          {/* Export Button */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={onExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="download-outline" size={22} color="#fff" />
            )}
            <Text style={styles.actionButtonText}>
              {isExporting ? 'Export en cours...' : 'Exporter les données'}
            </Text>
          </TouchableOpacity>

          {/* Import Button */}
          <TouchableOpacity 
            style={[styles.actionButton, styles.importButton]}
            onPress={onImport}
            disabled={isImporting}
          >
            {isImporting ? (
              <ActivityIndicator color="#4A90D9" size="small" />
            ) : (
              <Ionicons name="cloud-upload-outline" size={22} color="#4A90D9" />
            )}
            <Text style={[styles.actionButtonText, styles.importButtonText]}>
              {isImporting ? 'Import en cours...' : 'Importer des données'}
            </Text>
          </TouchableOpacity>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color="#718096" />
            <Text style={styles.infoText}>
              Les données sont exportées au format JSON et peuvent être restaurées 
              sur n'importe quel appareil avec l'application installée.
            </Text>
          </View>
        </View>

        {/* Treatment Settings */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="medical" size={24} color="#4A90D9" />
            <Text style={styles.cardTitle}>Paramètres du traitement</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Prescription actuelle</Text>
            <TextInput
              style={styles.textInput}
              value={prescription}
              onChangeText={setPrescription}
              placeholder="Ex: Xanax 0.5mg, 3x par jour"
              placeholderTextColor="#A0AEC0"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Objectif de dose (mg/jour)</Text>
            <TextInput
              style={styles.textInput}
              value={targetDose}
              onChangeText={setTargetDose}
              placeholder="0"
              placeholderTextColor="#A0AEC0"
              keyboardType="decimal-pad"
            />
          </View>

          <TouchableOpacity style={styles.saveSettingsButton} onPress={onSaveSettings}>
            <Ionicons name="checkmark" size={20} color="#fff" />
            <Text style={styles.saveSettingsText}>Enregistrer</Text>
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={[styles.card, styles.dangerCard]}>
          <View style={styles.cardHeader}>
            <Ionicons name="warning" size={24} color="#F44336" />
            <Text style={[styles.cardTitle, { color: '#F44336' }]}>Zone de danger</Text>
          </View>
          
          <Text style={styles.dangerDescription}>
            Supprimer toutes les données de l'application. Cette action est irréversible.
          </Text>

          <TouchableOpacity style={styles.dangerButton} onPress={onReset}>
            <Ionicons name="trash" size={20} color="#fff" />
            <Text style={styles.dangerButtonText}>Supprimer toutes les données</Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="information-circle" size={24} color="#4A90D9" />
            <Text style={styles.cardTitle}>À propos</Text>
          </View>
          
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Application</Text>
            <Text style={styles.aboutValue}>Suivi Sevrage Xanax</Text>
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerTitle}>⚕️ Avertissement médical</Text>
            <Text style={styles.disclaimerText}>
              Cette application est un outil d'aide au suivi personnel et ne remplace 
              en aucun cas un avis médical professionnel. Consultez toujours votre 
              médecin avant de modifier votre traitement.
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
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
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginLeft: 10,
  },
  cardDescription: {
    fontSize: 14,
    color: '#718096',
    lineHeight: 22,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3748',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  importButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#4A90D9',
  },
  importButtonText: {
    color: '#4A90D9',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#718096',
    marginLeft: 10,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3748',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D3748',
  },
  saveSettingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 14,
  },
  saveSettingsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  dangerCard: {
    borderWidth: 1,
    borderColor: '#FFCDD2',
    backgroundColor: '#FFEBEE',
  },
  dangerDescription: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 16,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F44336',
    borderRadius: 12,
    paddingVertical: 14,
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  aboutLabel: {
    fontSize: 14,
    color: '#718096',
  },
  aboutValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3748',
  },
  disclaimerBox: {
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB347',
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
});

export default SettingsScreen;
