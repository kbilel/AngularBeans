import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../providers/data_provider.dart';
import '../models/note.dart';

/// Notes Screen - Journal for daily thoughts and feelings
/// Allows users to document their experience during Xanax tapering

class NotesScreen extends StatefulWidget {
  const NotesScreen({super.key});

  @override
  State<NotesScreen> createState() => _NotesScreenState();
}

class _NotesScreenState extends State<NotesScreen> {
  final TextEditingController _noteController = TextEditingController();
  int _selectedMood = 3;

  final List<Map<String, dynamic>> _moods = [
    {'value': 1, 'emoji': '😢', 'label': 'Très mal', 'color': const Color(0xFFF44336)},
    {'value': 2, 'emoji': '😕', 'label': 'Mal', 'color': const Color(0xFFFF9800)},
    {'value': 3, 'emoji': '😐', 'label': 'Moyen', 'color': const Color(0xFFFFC107)},
    {'value': 4, 'emoji': '🙂', 'label': 'Bien', 'color': const Color(0xFF8BC34A)},
    {'value': 5, 'emoji': '😊', 'label': 'Très bien', 'color': const Color(0xFF4CAF50)},
  ];

  @override
  void initState() {
    super.initState();
    _loadTodayNote();
  }

  void _loadTodayNote() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final provider = context.read<DataProvider>();
      final todayNote = provider.getNote(provider.getToday());
      if (todayNote != null) {
        setState(() {
          _noteController.text = todayNote.content;
          _selectedMood = todayNote.mood;
        });
      }
    });
  }

  Future<void> _saveNote() async {
    if (_noteController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Veuillez écrire une note avant d\'enregistrer'),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    final provider = context.read<DataProvider>();
    await provider.updateNote(
      provider.getToday(),
      _noteController.text,
      mood: _selectedMood,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Note enregistrée avec succès!'),
        backgroundColor: Colors.green,
      ),
    );
  }

  String _formatDate(String dateStr) {
    final date = DateTime.parse(dateStr);
    return DateFormat('EEEE d MMMM', 'fr_FR').format(date);
  }

  Color _getMoodColor(int mood) {
    return _moods.firstWhere((m) => m['value'] == mood)['color'] as Color;
  }

  String _getMoodEmoji(int mood) {
    return _moods.firstWhere((m) => m['value'] == mood)['emoji'] as String;
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<DataProvider>(
      builder: (context, provider, child) {
        final sortedNotes = provider.getSortedNotes();

        return SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 60),
              // Header
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Journal',
                      style: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF2D3748),
                      ),
                    ),
                    SizedBox(height: 5),
                    Text(
                      'Notez vos sensations quotidiennes',
                      style: TextStyle(
                        fontSize: 16,
                        color: Color(0xFF718096),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Today's Note Card
              _buildTodayCard(provider),
              const SizedBox(height: 24),

              // Notes History
              _buildNotesHistory(sortedNotes, provider),
              const SizedBox(height: 100),
            ],
          ),
        );
      },
    );
  }

  Widget _buildTodayCard(DataProvider provider) {
    final today = provider.getToday();

    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.edit, color: Color(0xFF4A90D9), size: 24),
              const SizedBox(width: 10),
              const Text(
                "Aujourd'hui",
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFF2D3748),
                ),
              ),
            ],
          ),
          Padding(
            padding: const EdgeInsets.only(left: 34, top: 4, bottom: 16),
            child: Text(
              _formatDate(today),
              style: const TextStyle(
                fontSize: 14,
                color: Color(0xFF718096),
              ),
            ),
          ),

          // Mood Selector
          const Text(
            'Comment vous sentez-vous?',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: Color(0xFF2D3748),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: _moods.map((mood) {
              final isSelected = _selectedMood == mood['value'];
              return GestureDetector(
                onTap: () => setState(() => _selectedMood = mood['value'] as int),
                child: Column(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? (mood['color'] as Color).withOpacity(0.2)
                            : const Color(0xFFF7FAFC),
                        borderRadius: BorderRadius.circular(12),
                        border: isSelected
                            ? Border.all(color: mood['color'] as Color, width: 2)
                            : null,
                      ),
                      child: Text(
                        mood['emoji'] as String,
                        style: const TextStyle(fontSize: 24),
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      mood['label'] as String,
                      style: TextStyle(
                        fontSize: 10,
                        color: isSelected
                            ? mood['color'] as Color
                            : const Color(0xFF718096),
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),

          // Note Input
          Container(
            decoration: BoxDecoration(
              color: const Color(0xFFF7FAFC),
              borderRadius: BorderRadius.circular(12),
            ),
            child: TextField(
              controller: _noteController,
              maxLines: 6,
              decoration: const InputDecoration(
                border: InputBorder.none,
                contentPadding: EdgeInsets.all(16),
                hintText: 'Décrivez comment vous vous sentez aujourd\'hui...\n\n'
                    '• Symptômes physiques\n'
                    '• État émotionnel\n'
                    '• Qualité du sommeil',
                hintStyle: TextStyle(color: Color(0xFFA0AEC0), height: 1.5),
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Save Button
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _saveNote,
              icon: const Icon(Icons.check_circle, size: 20),
              label: const Text(
                'Enregistrer la note',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF4A90D9),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNotesHistory(List<Note> notes, DataProvider provider) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Historique des notes',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF2D3748),
            ),
          ),
          const SizedBox(height: 16),
          if (notes.isEmpty)
            _buildEmptyState()
          else
            ...notes.map((note) => _buildNoteItem(note, provider)).toList(),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 40),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
      ),
      child: const Center(
        child: Column(
          children: [
            Icon(
              Icons.description_outlined,
              size: 48,
              color: Color(0xFFCBD5E0),
            ),
            SizedBox(height: 12),
            Text(
              'Aucune note pour le moment',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w500,
                color: Color(0xFF718096),
              ),
            ),
            SizedBox(height: 4),
            Text(
              'Commencez à documenter votre parcours',
              style: TextStyle(
                fontSize: 14,
                color: Color(0xFFA0AEC0),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildNoteItem(Note note, DataProvider provider) {
    final dose = provider.getDose(note.date);

    return GestureDetector(
      onTap: () => _showNoteDetail(note, dose, provider),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 4,
              offset: const Offset(0, 1),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _formatDate(note.date),
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF2D3748),
                        ),
                      ),
                      if (dose != null)
                        Row(
                          children: [
                            const Icon(
                              Icons.medical_services,
                              size: 12,
                              color: Color(0xFF4A90D9),
                            ),
                            const SizedBox(width: 4),
                            Text(
                              '${dose.amount} mg',
                              style: const TextStyle(
                                fontSize: 12,
                                color: Color(0xFF4A90D9),
                              ),
                            ),
                          ],
                        ),
                    ],
                  ),
                ),
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: _getMoodColor(note.mood),
                    shape: BoxShape.circle,
                  ),
                  child: Center(
                    child: Text(
                      _getMoodEmoji(note.mood),
                      style: const TextStyle(fontSize: 18),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              note.content,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 14,
                color: Color(0xFF718096),
                height: 1.4,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showNoteDetail(Note note, dose, DataProvider provider) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.of(context).size.height * 0.85,
        ),
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _formatDate(note.date),
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF2D3748),
                            ),
                          ),
                          const SizedBox(height: 4),
                          Row(
                            children: [
                              Text(
                                _getMoodEmoji(note.mood),
                                style: const TextStyle(fontSize: 20),
                              ),
                              const SizedBox(width: 6),
                              Text(
                                _moods.firstWhere(
                                    (m) => m['value'] == note.mood)['label'] as String,
                                style: const TextStyle(
                                  fontSize: 14,
                                  color: Color(0xFF718096),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, color: Color(0xFF718096)),
                        onPressed: () => Navigator.pop(context),
                      ),
                    ],
                  ),
                  if (dose != null) ...[
                    const SizedBox(height: 16),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        vertical: 10,
                        horizontal: 14,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFFE6F0FA),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.medical_services,
                            size: 18,
                            color: Color(0xFF4A90D9),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'Dose du jour: ${dose.amount} mg',
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w500,
                              color: Color(0xFF4A90D9),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                  const SizedBox(height: 20),
                  Text(
                    note.content,
                    style: const TextStyle(
                      fontSize: 16,
                      color: Color(0xFF2D3748),
                      height: 1.6,
                    ),
                  ),
                  const SizedBox(height: 24),
                  TextButton.icon(
                    onPressed: () {
                      Navigator.pop(context);
                      _confirmDelete(note.date, provider);
                    },
                    icon: const Icon(Icons.delete_outline, color: Color(0xFFF44336)),
                    label: const Text(
                      'Supprimer cette note',
                      style: TextStyle(color: Color(0xFFF44336)),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _confirmDelete(String date, DataProvider provider) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Supprimer la note'),
        content: const Text('Êtes-vous sûr de vouloir supprimer cette note?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          TextButton(
            onPressed: () async {
              await provider.deleteNote(date);
              Navigator.pop(context);
            },
            child: const Text(
              'Supprimer',
              style: TextStyle(color: Color(0xFFF44336)),
            ),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _noteController.dispose();
    super.dispose();
  }
}
