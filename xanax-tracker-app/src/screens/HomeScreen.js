/**
 * Home Screen - Main dose tracking interface
 * Allows users to log their daily Xanax doses
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';

const HomeScreen = () => {
  const { getDose, updateDose, getToday, getYesterday, doses, isLoading } = useData();
  
  const today = getToday();
  const yesterday = getYesterday();
  
  // State for dose inputs
  const [todayDose, setTodayDose] = useState('');
  const [yesterdayDose, setYesterdayDose] = useState('');
  
  // Load existing doses on mount
  useEffect(() => {
    const todayData = getDose(today);
    const yesterdayData = getDose(yesterday);
    
    if (todayData) setTodayDose(todayData.amount.toString());
    if (yesterdayData) setYesterdayDose(yesterdayData.amount.toString());
  }, [today, yesterday, doses]);

  /**
   * Handle saving today's dose
   */
  const handleSaveTodayDose = async () => {
    const amount = parseFloat(todayDose);
    if (isNaN(amount) || amount < 0) {
      Alert.alert('Erreur', 'Veuillez entrer une dose valide (nombre positif)');
      return;
    }
    
    await updateDose(today, amount);
    Alert.alert('Succès', `Dose de ${amount} mg enregistrée pour aujourd'hui`);
  };

  /**
   * Handle saving yesterday's dose
   */
  const handleSaveYesterdayDose = async () => {
    const amount = parseFloat(yesterdayDose);
    if (isNaN(amount) || amount < 0) {
      Alert.alert('Erreur', 'Veuillez entrer une dose valide (nombre positif)');
      return;
    }
    
    await updateDose(yesterday, amount);
    Alert.alert('Succès', `Dose de ${amount} mg enregistrée pour hier`);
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
   * Calculate statistics
   */
  const calculateStats = () => {
    const doseValues = Object.values(doses).map(d => d.amount).filter(a => !isNaN(a));
    if (doseValues.length === 0) return { avg: 0, min: 0, max: 0, total: 0 };
    
    const sum = doseValues.reduce((a, b) => a + b, 0);
    return {
      avg: (sum / doseValues.length).toFixed(2),
      min: Math.min(...doseValues).toFixed(2),
      max: Math.max(...doseValues).toFixed(2),
      total: doseValues.length,
    };
  };

  const stats = calculateStats();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Suivi Sevrage Xanax</Text>
          <Text style={styles.headerSubtitle}>Enregistrez vos doses quotidiennes</Text>
        </View>

        {/* Today's Dose Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="today" size={24} color="#4A90D9" />
            <Text style={styles.cardTitle}>Aujourd'hui</Text>
          </View>
          <Text style={styles.cardDate}>{formatDate(today)}</Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={todayDose}
              onChangeText={setTodayDose}
              placeholder="0.00"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
            />
            <Text style={styles.unit}>mg</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={handleSaveTodayDose}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>Enregistrer</Text>
          </TouchableOpacity>
        </View>

        {/* Yesterday's Dose Card */}
        <View style={[styles.card, styles.cardYesterday]}>
          <View style={styles.cardHeader}>
            <Ionicons name="time" size={24} color="#7B68EE" />
            <Text style={styles.cardTitle}>Hier</Text>
          </View>
          <Text style={styles.cardDate}>{formatDate(yesterday)}</Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={yesterdayDose}
              onChangeText={setYesterdayDose}
              placeholder="0.00"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
            />
            <Text style={styles.unit}>mg</Text>
          </View>
          
          <TouchableOpacity 
            style={[styles.saveButton, styles.saveButtonYesterday]}
            onPress={handleSaveYesterdayDose}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>Enregistrer</Text>
          </TouchableOpacity>
        </View>

        {/* Statistics Card */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Statistiques</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Jours enregistrés</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.avg}</Text>
              <Text style={styles.statLabel}>Moyenne (mg)</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.min}</Text>
              <Text style={styles.statLabel}>Min (mg)</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.max}</Text>
              <Text style={styles.statLabel}>Max (mg)</Text>
            </View>
          </View>
        </View>

        {/* Tips Card */}
        <View style={styles.tipsCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="bulb" size={24} color="#FFB347" />
            <Text style={styles.tipsTitle}>Conseil du jour</Text>
          </View>
          <Text style={styles.tipsText}>
            Le sevrage progressif est la méthode la plus sûre. Réduisez votre dose 
            de 5-10% toutes les 1-2 semaines selon les recommandations de votre médecin.
          </Text>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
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
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardYesterday: {
    borderLeftWidth: 4,
    borderLeftColor: '#7B68EE',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D3748',
    marginLeft: 10,
  },
  cardDate: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 16,
    marginLeft: 34,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    fontSize: 32,
    fontWeight: '600',
    color: '#2D3748',
    paddingVertical: 16,
  },
  unit: {
    fontSize: 20,
    color: '#718096',
    fontWeight: '500',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 14,
  },
  saveButtonYesterday: {
    backgroundColor: '#7B68EE',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#F7FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90D9',
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    marginTop: 4,
    textAlign: 'center',
  },
  tipsCard: {
    backgroundColor: '#FFF9E6',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB347',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginLeft: 10,
  },
  tipsText: {
    fontSize: 14,
    color: '#718096',
    lineHeight: 22,
    marginTop: 12,
  },
  bottomSpacer: {
    height: 100,
  },
});

export default HomeScreen;
