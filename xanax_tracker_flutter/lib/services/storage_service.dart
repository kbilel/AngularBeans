import 'dart:convert';
import 'dart:io';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import 'package:file_picker/file_picker.dart';
import '../models/dose.dart';
import '../models/note.dart';
import '../models/beck_entry.dart';

/// Service class for managing local data persistence
/// Uses SharedPreferences for React Native-like local storage

class StorageService {
  static const String _dosesKey = 'xanax_tracker_doses';
  static const String _notesKey = 'xanax_tracker_notes';
  static const String _beckEntriesKey = 'xanax_tracker_beck';
  static const String _settingsKey = 'xanax_tracker_settings';

  // ============ DOSES ============

  /// Save all doses to local storage
  Future<bool> saveDoses(Map<String, Dose> doses) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final Map<String, dynamic> jsonMap = {};
      doses.forEach((key, value) {
        jsonMap[key] = value.toJson();
      });
      return await prefs.setString(_dosesKey, jsonEncode(jsonMap));
    } catch (e) {
      print('Error saving doses: $e');
      return false;
    }
  }

  /// Load all doses from local storage
  Future<Map<String, Dose>> loadDoses() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final String? data = prefs.getString(_dosesKey);
      if (data == null) return {};

      final Map<String, dynamic> jsonMap = jsonDecode(data);
      final Map<String, Dose> doses = {};
      jsonMap.forEach((key, value) {
        doses[key] = Dose.fromJson(value as Map<String, dynamic>);
      });
      return doses;
    } catch (e) {
      print('Error loading doses: $e');
      return {};
    }
  }

  // ============ NOTES ============

  /// Save all notes to local storage
  Future<bool> saveNotes(Map<String, Note> notes) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final Map<String, dynamic> jsonMap = {};
      notes.forEach((key, value) {
        jsonMap[key] = value.toJson();
      });
      return await prefs.setString(_notesKey, jsonEncode(jsonMap));
    } catch (e) {
      print('Error saving notes: $e');
      return false;
    }
  }

  /// Load all notes from local storage
  Future<Map<String, Note>> loadNotes() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final String? data = prefs.getString(_notesKey);
      if (data == null) return {};

      final Map<String, dynamic> jsonMap = jsonDecode(data);
      final Map<String, Note> notes = {};
      jsonMap.forEach((key, value) {
        notes[key] = Note.fromJson(value as Map<String, dynamic>);
      });
      return notes;
    } catch (e) {
      print('Error loading notes: $e');
      return {};
    }
  }

  // ============ BECK ENTRIES ============

  /// Save all Beck entries to local storage
  Future<bool> saveBeckEntries(List<BeckEntry> entries) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final List<Map<String, dynamic>> jsonList =
          entries.map((e) => e.toJson()).toList();
      return await prefs.setString(_beckEntriesKey, jsonEncode(jsonList));
    } catch (e) {
      print('Error saving Beck entries: $e');
      return false;
    }
  }

  /// Load all Beck entries from local storage
  Future<List<BeckEntry>> loadBeckEntries() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final String? data = prefs.getString(_beckEntriesKey);
      if (data == null) return [];

      final List<dynamic> jsonList = jsonDecode(data);
      return jsonList
          .map((e) => BeckEntry.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      print('Error loading Beck entries: $e');
      return [];
    }
  }

  // ============ SETTINGS ============

  /// Save settings to local storage
  Future<bool> saveSettings(Map<String, dynamic> settings) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      return await prefs.setString(_settingsKey, jsonEncode(settings));
    } catch (e) {
      print('Error saving settings: $e');
      return false;
    }
  }

  /// Load settings from local storage
  Future<Map<String, dynamic>> loadSettings() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final String? data = prefs.getString(_settingsKey);
      if (data == null) {
        return {
          'targetDose': 0.0,
          'currentPrescription': '',
          'startDate': null,
        };
      }
      return jsonDecode(data) as Map<String, dynamic>;
    } catch (e) {
      print('Error loading settings: $e');
      return {
        'targetDose': 0.0,
        'currentPrescription': '',
        'startDate': null,
      };
    }
  }

  // ============ EXPORT/IMPORT ============

  /// Export all data to a JSON file and share it
  Future<Map<String, dynamic>> exportAllData() async {
    try {
      // Load all data
      final doses = await loadDoses();
      final notes = await loadNotes();
      final beckEntries = await loadBeckEntries();
      final settings = await loadSettings();

      // Create export object
      final exportData = {
        'version': '1.0',
        'exportDate': DateTime.now().toIso8601String(),
        'appName': 'Xanax Tracker - Suivi Sevrage (Flutter)',
        'data': {
          'doses': doses.map((key, value) => MapEntry(key, value.toJson())),
          'notes': notes.map((key, value) => MapEntry(key, value.toJson())),
          'beckEntries': beckEntries.map((e) => e.toJson()).toList(),
          'settings': settings,
        },
      };

      // Get temporary directory
      final directory = await getTemporaryDirectory();
      final fileName =
          'xanax_tracker_backup_${DateTime.now().toIso8601String().split('T')[0]}.json';
      final file = File('${directory.path}/$fileName');

      // Write file
      await file.writeAsString(jsonEncode(exportData));

      // Share file
      await Share.shareXFiles(
        [XFile(file.path)],
        subject: 'Sauvegarde Suivi Sevrage Xanax',
      );

      return {'success': true, 'message': 'Données exportées avec succès!'};
    } catch (e) {
      print('Error exporting data: $e');
      return {'success': false, 'message': 'Erreur lors de l\'export: $e'};
    }
  }

  /// Import data from a JSON file
  Future<Map<String, dynamic>> importData() async {
    try {
      // Pick file
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['json'],
      );

      if (result == null || result.files.isEmpty) {
        return {'success': false, 'message': 'Import annulé'};
      }

      // Read file
      final file = File(result.files.first.path!);
      final content = await file.readAsString();
      final importedData = jsonDecode(content) as Map<String, dynamic>;

      // Validate data structure
      if (!importedData.containsKey('data') ||
          !importedData.containsKey('version')) {
        return {'success': false, 'message': 'Format de fichier invalide'};
      }

      final data = importedData['data'] as Map<String, dynamic>;

      // Import doses
      if (data.containsKey('doses')) {
        final dosesJson = data['doses'] as Map<String, dynamic>;
        final Map<String, Dose> doses = {};
        dosesJson.forEach((key, value) {
          doses[key] = Dose.fromJson(value as Map<String, dynamic>);
        });
        await saveDoses(doses);
      }

      // Import notes
      if (data.containsKey('notes')) {
        final notesJson = data['notes'] as Map<String, dynamic>;
        final Map<String, Note> notes = {};
        notesJson.forEach((key, value) {
          notes[key] = Note.fromJson(value as Map<String, dynamic>);
        });
        await saveNotes(notes);
      }

      // Import Beck entries
      if (data.containsKey('beckEntries')) {
        final beckJson = data['beckEntries'] as List<dynamic>;
        final List<BeckEntry> entries = beckJson
            .map((e) => BeckEntry.fromJson(e as Map<String, dynamic>))
            .toList();
        await saveBeckEntries(entries);
      }

      // Import settings
      if (data.containsKey('settings')) {
        await saveSettings(data['settings'] as Map<String, dynamic>);
      }

      return {'success': true, 'message': 'Données importées avec succès!'};
    } catch (e) {
      print('Error importing data: $e');
      return {'success': false, 'message': 'Erreur lors de l\'import: $e'};
    }
  }

  /// Clear all data
  Future<bool> clearAllData() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_dosesKey);
      await prefs.remove(_notesKey);
      await prefs.remove(_beckEntriesKey);
      await prefs.remove(_settingsKey);
      return true;
    } catch (e) {
      print('Error clearing data: $e');
      return false;
    }
  }
}
