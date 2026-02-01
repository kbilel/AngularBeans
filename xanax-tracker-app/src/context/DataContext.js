/**
 * Data Context - Global state management for the Xanax Tracker app
 * Provides centralized data access and management across all screens
 */

import React, { createContext, useState, useContext, useEffect } from 'react';
import {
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
} from '../utils/storage';

// Create context
const DataContext = createContext();

/**
 * Custom hook to use the data context
 * @returns {Object} context value
 */
export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

/**
 * Data Provider Component
 * Wraps the app and provides global state management
 */
export const DataProvider = ({ children }) => {
  // State for doses (date -> {amount, unit})
  const [doses, setDoses] = useState({});
  
  // State for notes (date -> {content, mood})
  const [notes, setNotes] = useState({});
  
  // State for Beck table entries
  const [beckEntries, setBeckEntries] = useState([]);
  
  // State for app settings
  const [settings, setSettings] = useState({
    targetDose: 0,
    currentPrescription: '',
    startDate: null,
  });
  
  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Load all data on mount
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [loadedDoses, loadedNotes, loadedBeck, loadedSettings] = await Promise.all([
          loadDoses(),
          loadNotes(),
          loadBeckEntries(),
          loadSettings(),
        ]);
        
        setDoses(loadedDoses);
        setNotes(loadedNotes);
        setBeckEntries(loadedBeck);
        setSettings(loadedSettings);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllData();
  }, []);

  /**
   * Add or update a dose for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {number} amount - Dose amount in mg
   * @param {string} unit - Unit (default 'mg')
   */
  const updateDose = async (date, amount, unit = 'mg') => {
    const newDoses = {
      ...doses,
      [date]: { amount, unit, updatedAt: new Date().toISOString() },
    };
    setDoses(newDoses);
    await saveDoses(newDoses);
  };

  /**
   * Delete a dose for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   */
  const deleteDose = async (date) => {
    const newDoses = { ...doses };
    delete newDoses[date];
    setDoses(newDoses);
    await saveDoses(newDoses);
  };

  /**
   * Add or update a note for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {string} content - Note content
   * @param {number} mood - Mood rating (1-5)
   */
  const updateNote = async (date, content, mood = 3) => {
    const newNotes = {
      ...notes,
      [date]: { content, mood, updatedAt: new Date().toISOString() },
    };
    setNotes(newNotes);
    await saveNotes(newNotes);
  };

  /**
   * Delete a note for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   */
  const deleteNote = async (date) => {
    const newNotes = { ...notes };
    delete newNotes[date];
    setNotes(newNotes);
    await saveNotes(newNotes);
  };

  /**
   * Add a new Beck table entry
   * @param {Object} entry - Beck entry object
   */
  const addBeckEntry = async (entry) => {
    const newEntry = {
      ...entry,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const newEntries = [newEntry, ...beckEntries];
    setBeckEntries(newEntries);
    await saveBeckEntries(newEntries);
    return newEntry;
  };

  /**
   * Update an existing Beck entry
   * @param {string} id - Entry ID
   * @param {Object} updates - Fields to update
   */
  const updateBeckEntry = async (id, updates) => {
    const newEntries = beckEntries.map((entry) =>
      entry.id === id
        ? { ...entry, ...updates, updatedAt: new Date().toISOString() }
        : entry
    );
    setBeckEntries(newEntries);
    await saveBeckEntries(newEntries);
  };

  /**
   * Delete a Beck entry
   * @param {string} id - Entry ID
   */
  const deleteBeckEntry = async (id) => {
    const newEntries = beckEntries.filter((entry) => entry.id !== id);
    setBeckEntries(newEntries);
    await saveBeckEntries(newEntries);
  };

  /**
   * Update app settings
   * @param {Object} newSettings - Settings to update
   */
  const updateSettings = async (newSettings) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    await saveSettings(updated);
  };

  /**
   * Export all data to file
   */
  const handleExport = async () => {
    return await exportAllData();
  };

  /**
   * Import data from file
   */
  const handleImport = async () => {
    const result = await importData();
    if (result.success) {
      // Reload all data after import
      const [loadedDoses, loadedNotes, loadedBeck, loadedSettings] = await Promise.all([
        loadDoses(),
        loadNotes(),
        loadBeckEntries(),
        loadSettings(),
      ]);
      setDoses(loadedDoses);
      setNotes(loadedNotes);
      setBeckEntries(loadedBeck);
      setSettings(loadedSettings);
    }
    return result;
  };

  /**
   * Get dose for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   */
  const getDose = (date) => doses[date] || null;

  /**
   * Get note for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   */
  const getNote = (date) => notes[date] || null;

  /**
   * Get today's date in YYYY-MM-DD format
   */
  const getToday = () => new Date().toISOString().split('T')[0];

  /**
   * Get yesterday's date in YYYY-MM-DD format
   */
  const getYesterday = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
  };

  // Context value
  const value = {
    // Data
    doses,
    notes,
    beckEntries,
    settings,
    isLoading,
    
    // Dose functions
    updateDose,
    deleteDose,
    getDose,
    
    // Note functions
    updateNote,
    deleteNote,
    getNote,
    
    // Beck functions
    addBeckEntry,
    updateBeckEntry,
    deleteBeckEntry,
    
    // Settings
    updateSettings,
    
    // Export/Import
    handleExport,
    handleImport,
    
    // Helpers
    getToday,
    getYesterday,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export default DataContext;
