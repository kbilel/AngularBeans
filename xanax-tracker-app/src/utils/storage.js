/**
 * Storage utility for managing local data persistence
 * Uses AsyncStorage for React Native local storage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

// Storage keys
const STORAGE_KEYS = {
  DOSES: '@xanax_tracker_doses',
  NOTES: '@xanax_tracker_notes',
  BECK_ENTRIES: '@xanax_tracker_beck',
  SETTINGS: '@xanax_tracker_settings',
};

/**
 * Save doses data to local storage
 * @param {Object} doses - Object with date keys and dose values
 */
export const saveDoses = async (doses) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.DOSES, JSON.stringify(doses));
    return true;
  } catch (error) {
    console.error('Error saving doses:', error);
    return false;
  }
};

/**
 * Load doses data from local storage
 * @returns {Object} doses data or empty object
 */
export const loadDoses = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DOSES);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error loading doses:', error);
    return {};
  }
};

/**
 * Save notes data to local storage
 * @param {Object} notes - Object with date keys and note content
 */
export const saveNotes = async (notes) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    return true;
  } catch (error) {
    console.error('Error saving notes:', error);
    return false;
  }
};

/**
 * Load notes data from local storage
 * @returns {Object} notes data or empty object
 */
export const loadNotes = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error loading notes:', error);
    return {};
  }
};

/**
 * Save Beck table entries to local storage
 * @param {Array} entries - Array of Beck table entries
 */
export const saveBeckEntries = async (entries) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.BECK_ENTRIES, JSON.stringify(entries));
    return true;
  } catch (error) {
    console.error('Error saving Beck entries:', error);
    return false;
  }
};

/**
 * Load Beck table entries from local storage
 * @returns {Array} Beck entries or empty array
 */
export const loadBeckEntries = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.BECK_ENTRIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading Beck entries:', error);
    return [];
  }
};

/**
 * Save settings to local storage
 * @param {Object} settings - App settings
 */
export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

/**
 * Load settings from local storage
 * @returns {Object} settings or default settings
 */
export const loadSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {
      targetDose: 0,
      currentPrescription: '',
      startDate: null,
    };
  } catch (error) {
    console.error('Error loading settings:', error);
    return {
      targetDose: 0,
      currentPrescription: '',
      startDate: null,
    };
  }
};

/**
 * Export all data to a JSON file
 * @returns {boolean} success status
 */
export const exportAllData = async () => {
  try {
    // Load all data
    const doses = await loadDoses();
    const notes = await loadNotes();
    const beckEntries = await loadBeckEntries();
    const settings = await loadSettings();

    // Create export object
    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      appName: 'Xanax Tracker - Suivi Sevrage',
      data: {
        doses,
        notes,
        beckEntries,
        settings,
      },
    };

    // Create file path
    const fileName = `xanax_tracker_backup_${new Date().toISOString().split('T')[0]}.json`;
    const filePath = `${FileSystem.documentDirectory}${fileName}`;

    // Write file
    await FileSystem.writeAsStringAsync(filePath, JSON.stringify(exportData, null, 2));

    // Share file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'application/json',
        dialogTitle: 'Exporter les données de suivi',
      });
      return { success: true, message: 'Données exportées avec succès!' };
    } else {
      return { success: false, message: 'Le partage n\'est pas disponible sur cet appareil' };
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    return { success: false, message: `Erreur lors de l'export: ${error.message}` };
  }
};

/**
 * Import data from a JSON file
 * @returns {Object} result with success status and message
 */
export const importData = async () => {
  try {
    // Pick document
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return { success: false, message: 'Import annulé' };
    }

    // Read file content
    const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
    const importedData = JSON.parse(fileContent);

    // Validate data structure
    if (!importedData.data || !importedData.version) {
      return { success: false, message: 'Format de fichier invalide' };
    }

    // Import each data type
    const { doses, notes, beckEntries, settings } = importedData.data;

    if (doses) await saveDoses(doses);
    if (notes) await saveNotes(notes);
    if (beckEntries) await saveBeckEntries(beckEntries);
    if (settings) await saveSettings(settings);

    return { success: true, message: 'Données importées avec succès!' };
  } catch (error) {
    console.error('Error importing data:', error);
    return { success: false, message: `Erreur lors de l'import: ${error.message}` };
  }
};

/**
 * Clear all data (for testing or reset)
 * @returns {boolean} success status
 */
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

export default {
  saveDoses,
  loadDoses,
  saveNotes,
  loadNotes,
  saveBeckEntries,
  loadBeckEntries,
  saveSettings,
  loadSettings,
  exportAllData,
  importData,
  clearAllData,
};
