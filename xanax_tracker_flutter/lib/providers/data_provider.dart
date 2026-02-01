import 'package:flutter/foundation.dart';
import '../models/dose.dart';
import '../models/note.dart';
import '../models/beck_entry.dart';
import '../services/storage_service.dart';

/// Provider class for managing application state
/// Uses ChangeNotifier for reactive updates

class DataProvider extends ChangeNotifier {
  final StorageService _storage = StorageService();

  // Data maps
  Map<String, Dose> _doses = {};
  Map<String, Note> _notes = {};
  List<BeckEntry> _beckEntries = [];
  Map<String, dynamic> _settings = {
    'targetDose': 0.0,
    'currentPrescription': '',
    'startDate': null,
  };

  // Loading state
  bool _isLoading = true;

  // Getters
  Map<String, Dose> get doses => _doses;
  Map<String, Note> get notes => _notes;
  List<BeckEntry> get beckEntries => _beckEntries;
  Map<String, dynamic> get settings => _settings;
  bool get isLoading => _isLoading;

  /// Initialize provider and load data from storage
  Future<void> initialize() async {
    _isLoading = true;
    notifyListeners();

    try {
      _doses = await _storage.loadDoses();
      _notes = await _storage.loadNotes();
      _beckEntries = await _storage.loadBeckEntries();
      _settings = await _storage.loadSettings();
    } catch (e) {
      print('Error initializing data: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  // ============ DOSE METHODS ============

  /// Get today's date in YYYY-MM-DD format
  String getToday() {
    return DateTime.now().toIso8601String().split('T')[0];
  }

  /// Get yesterday's date in YYYY-MM-DD format
  String getYesterday() {
    final yesterday = DateTime.now().subtract(const Duration(days: 1));
    return yesterday.toIso8601String().split('T')[0];
  }

  /// Get dose for a specific date
  Dose? getDose(String date) => _doses[date];

  /// Update or add dose for a specific date
  Future<void> updateDose(String date, double amount, {String unit = 'mg'}) async {
    _doses[date] = Dose(date: date, amount: amount, unit: unit);
    await _storage.saveDoses(_doses);
    notifyListeners();
  }

  /// Delete dose for a specific date
  Future<void> deleteDose(String date) async {
    _doses.remove(date);
    await _storage.saveDoses(_doses);
    notifyListeners();
  }

  /// Calculate dose statistics
  Map<String, dynamic> getDoseStats() {
    if (_doses.isEmpty) {
      return {'avg': 0.0, 'min': 0.0, 'max': 0.0, 'total': 0};
    }

    final amounts = _doses.values.map((d) => d.amount).toList();
    final sum = amounts.reduce((a, b) => a + b);

    return {
      'avg': sum / amounts.length,
      'min': amounts.reduce((a, b) => a < b ? a : b),
      'max': amounts.reduce((a, b) => a > b ? a : b),
      'total': amounts.length,
    };
  }

  // ============ NOTE METHODS ============

  /// Get note for a specific date
  Note? getNote(String date) => _notes[date];

  /// Update or add note for a specific date
  Future<void> updateNote(String date, String content, {int mood = 3}) async {
    _notes[date] = Note(date: date, content: content, mood: mood);
    await _storage.saveNotes(_notes);
    notifyListeners();
  }

  /// Delete note for a specific date
  Future<void> deleteNote(String date) async {
    _notes.remove(date);
    await _storage.saveNotes(_notes);
    notifyListeners();
  }

  /// Get all notes sorted by date (most recent first)
  List<Note> getSortedNotes() {
    final notesList = _notes.values.toList();
    notesList.sort((a, b) => b.date.compareTo(a.date));
    return notesList;
  }

  // ============ BECK ENTRY METHODS ============

  /// Add a new Beck entry
  Future<BeckEntry> addBeckEntry(BeckEntry entry) async {
    _beckEntries.insert(0, entry);
    await _storage.saveBeckEntries(_beckEntries);
    notifyListeners();
    return entry;
  }

  /// Update an existing Beck entry
  Future<void> updateBeckEntry(String id, BeckEntry updatedEntry) async {
    final index = _beckEntries.indexWhere((e) => e.id == id);
    if (index != -1) {
      _beckEntries[index] = updatedEntry;
      await _storage.saveBeckEntries(_beckEntries);
      notifyListeners();
    }
  }

  /// Delete a Beck entry
  Future<void> deleteBeckEntry(String id) async {
    _beckEntries.removeWhere((e) => e.id == id);
    await _storage.saveBeckEntries(_beckEntries);
    notifyListeners();
  }

  // ============ SETTINGS METHODS ============

  /// Update settings
  Future<void> updateSettings(Map<String, dynamic> newSettings) async {
    _settings = {..._settings, ...newSettings};
    await _storage.saveSettings(_settings);
    notifyListeners();
  }

  // ============ EXPORT/IMPORT METHODS ============

  /// Export all data
  Future<Map<String, dynamic>> exportData() async {
    return await _storage.exportAllData();
  }

  /// Import data
  Future<Map<String, dynamic>> importData() async {
    final result = await _storage.importData();
    if (result['success'] == true) {
      // Reload all data after import
      await initialize();
    }
    return result;
  }

  /// Clear all data
  Future<bool> clearAllData() async {
    final success = await _storage.clearAllData();
    if (success) {
      _doses = {};
      _notes = {};
      _beckEntries = [];
      _settings = {
        'targetDose': 0.0,
        'currentPrescription': '',
        'startDate': null,
      };
      notifyListeners();
    }
    return success;
  }
}
