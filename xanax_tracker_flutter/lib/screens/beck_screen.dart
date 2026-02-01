import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../providers/data_provider.dart';
import '../models/beck_entry.dart';

/// Beck Table Screen - Cognitive Behavioral Therapy Tool
/// 
/// The Beck Thought Record helps identify and challenge negative thoughts

class BeckScreen extends StatefulWidget {
  const BeckScreen({super.key});

  @override
  State<BeckScreen> createState() => _BeckScreenState();
}

class _BeckScreenState extends State<BeckScreen> {
  bool _showForm = false;

  // Form controllers
  final _situationController = TextEditingController();
  final _emotionsController = TextEditingController();
  final _thoughtsController = TextEditingController();
  final _evidenceForController = TextEditingController();
  final _evidenceAgainstController = TextEditingController();
  final _alternativeController = TextEditingController();
  final _outcomeController = TextEditingController();
  int _emotionIntensity = 50;
  int _outcomeIntensity = 50;

  final List<String> _commonEmotions = [
    'Anxiété', 'Peur', 'Tristesse', 'Colère', 'Frustration',
    'Honte', 'Culpabilité', 'Désespoir', 'Stress', 'Panique',
  ];

  void _resetForm() {
    _situationController.clear();
    _emotionsController.clear();
    _thoughtsController.clear();
    _evidenceForController.clear();
    _evidenceAgainstController.clear();
    _alternativeController.clear();
    _outcomeController.clear();
    _emotionIntensity = 50;
    _outcomeIntensity = 50;
  }

  Future<void> _saveEntry() async {
    if (_situationController.text.trim().isEmpty) {
      _showError('Veuillez décrire la situation');
      return;
    }
    if (_emotionsController.text.trim().isEmpty) {
      _showError('Veuillez identifier vos émotions');
      return;
    }
    if (_thoughtsController.text.trim().isEmpty) {
      _showError('Veuillez noter vos pensées automatiques');
      return;
    }

    final entry = BeckEntry(
      date: DateFormat('yyyy-MM-dd').format(DateTime.now()),
      situation: _situationController.text.trim(),
      emotions: _emotionsController.text.trim(),
      emotionIntensity: _emotionIntensity,
      automaticThoughts: _thoughtsController.text.trim(),
      evidenceFor: _evidenceForController.text.trim(),
      evidenceAgainst: _evidenceAgainstController.text.trim(),
      alternativeThought: _alternativeController.text.trim(),
      outcome: _outcomeController.text.trim(),
      outcomeIntensity: _outcomeIntensity,
    );

    final provider = context.read<DataProvider>();
    await provider.addBeckEntry(entry);

    _resetForm();
    setState(() => _showForm = false);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Fiche de pensée enregistrée!'),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), backgroundColor: Colors.orange),
    );
  }

  Color _getIntensityColor(int intensity) {
    if (intensity <= 30) return const Color(0xFF4CAF50);
    if (intensity <= 50) return const Color(0xFFFFC107);
    if (intensity <= 70) return const Color(0xFFFF9800);
    return const Color(0xFFF44336);
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<DataProvider>(
      builder: (context, provider, child) {
        if (_showForm) {
          return _buildForm();
        }
        return _buildMainView(provider);
      },
    );
  }

  Widget _buildMainView(DataProvider provider) {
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
                  'Tableau de Beck',
                  style: TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF2D3748),
                  ),
                ),
                SizedBox(height: 5),
                Text(
                  'Thérapie Cognitive Comportementale',
                  style: TextStyle(
                    fontSize: 16,
                    color: Color(0xFF718096),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Info Card
          _buildInfoCard(),
          const SizedBox(height: 16),

          // Add Button
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () => setState(() => _showForm = true),
                icon: const Icon(Icons.add_circle, size: 24),
                label: const Text(
                  'Nouvelle fiche de pensée',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF4A90D9),
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 24),

          // History
          _buildHistory(provider),
          const SizedBox(height: 100),
        ],
      ),
    );
  }

  Widget _buildInfoCard() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFE6F0FA),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.info, color: Color(0xFF4A90D9), size: 24),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: const [
                Text(
                  "Qu'est-ce que le tableau de Beck?",
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF2D3748),
                  ),
                ),
                SizedBox(height: 4),
                Text(
                  "C'est un outil de la TCC qui aide à identifier les pensées "
                  "négatives automatiques et à les remplacer par des pensées "
                  "plus équilibrées.",
                  style: TextStyle(
                    fontSize: 13,
                    color: Color(0xFF4A5568),
                    height: 1.4,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHistory(DataProvider provider) {
    final entries = provider.beckEntries;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Historique (${entries.length} fiches)',
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF2D3748),
            ),
          ),
          const SizedBox(height: 16),
          if (entries.isEmpty)
            _buildEmptyState()
          else
            ...entries.map((e) => _buildEntryCard(e, provider)).toList(),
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
            Icon(Icons.description_outlined, size: 48, color: Color(0xFFCBD5E0)),
            SizedBox(height: 12),
            Text(
              'Aucune fiche enregistrée',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w500,
                color: Color(0xFF718096),
              ),
            ),
            SizedBox(height: 4),
            Text(
              'Commencez à identifier vos pensées',
              style: TextStyle(fontSize: 14, color: Color(0xFFA0AEC0)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEntryCard(BeckEntry entry, DataProvider provider) {
    return GestureDetector(
      onTap: () => _showEntryDetail(entry, provider),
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
                Text(
                  DateFormat('d MMM yyyy', 'fr_FR').format(DateTime.parse(entry.date)),
                  style: const TextStyle(fontSize: 12, color: Color(0xFF718096)),
                ),
                Row(
                  children: [
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: _getIntensityColor(entry.emotionIntensity),
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 4),
                    Text(
                      '${entry.emotionIntensity}%',
                      style: const TextStyle(fontSize: 12, color: Color(0xFF718096)),
                    ),
                    const SizedBox(width: 8),
                    const Icon(Icons.arrow_forward, size: 14, color: Color(0xFF718096)),
                    const SizedBox(width: 8),
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: _getIntensityColor(entry.outcomeIntensity),
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 4),
                    Text(
                      '${entry.outcomeIntensity}%',
                      style: const TextStyle(fontSize: 12, color: Color(0xFF718096)),
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              entry.emotions,
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: Color(0xFF2D3748),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              entry.situation,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 13,
                color: Color(0xFF718096),
                height: 1.4,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showEntryDetail(BeckEntry entry, DataProvider provider) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.9,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        builder: (context, scrollController) => Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: ListView(
            controller: scrollController,
            padding: const EdgeInsets.all(24),
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    DateFormat('d MMMM yyyy', 'fr_FR').format(DateTime.parse(entry.date)),
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF2D3748),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Color(0xFF718096)),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              _buildDetailSection('Émotions', entry.emotions, null),
              _buildIntensityRow('Intensité:', entry.emotionIntensity),
              const SizedBox(height: 16),

              _buildDetailSection('Situation', entry.situation, null),
              _buildDetailSection('Pensées automatiques', entry.automaticThoughts, null),

              if (entry.evidenceFor.isNotEmpty)
                _buildDetailSection(
                  'Arguments POUR',
                  entry.evidenceFor,
                  const Color(0xFFFFF3E0),
                  borderColor: const Color(0xFFFF9800),
                ),

              if (entry.evidenceAgainst.isNotEmpty)
                _buildDetailSection(
                  'Arguments CONTRE',
                  entry.evidenceAgainst,
                  const Color(0xFFE8F5E9),
                  borderColor: const Color(0xFF4CAF50),
                ),

              if (entry.alternativeThought.isNotEmpty)
                _buildDetailSection(
                  'Pensée alternative',
                  entry.alternativeThought,
                  const Color(0xFFE3F2FD),
                  borderColor: const Color(0xFF2196F3),
                ),

              if (entry.outcome.isNotEmpty) ...[
                _buildDetailSection('Résultat', entry.outcome, null),
                _buildIntensityRow('Nouvelle intensité:', entry.outcomeIntensity),
              ],

              const SizedBox(height: 24),
              TextButton.icon(
                onPressed: () {
                  Navigator.pop(context);
                  _confirmDelete(entry.id, provider);
                },
                icon: const Icon(Icons.delete_outline, color: Color(0xFFF44336)),
                label: const Text(
                  'Supprimer cette fiche',
                  style: TextStyle(color: Color(0xFFF44336)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailSection(String label, String content, Color? bgColor,
      {Color? borderColor}) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: bgColor ?? const Color(0xFFF7FAFC),
        borderRadius: BorderRadius.circular(12),
        border: borderColor != null
            ? Border(left: BorderSide(color: borderColor, width: 4))
            : null,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label.toUpperCase(),
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: Color(0xFF4A90D9),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            content,
            style: const TextStyle(
              fontSize: 15,
              color: Color(0xFF2D3748),
              height: 1.5,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildIntensityRow(String label, int intensity) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 13, color: Color(0xFF718096)),
          ),
          const SizedBox(width: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: _getIntensityColor(intensity),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Text(
              '$intensity%',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 13,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _confirmDelete(String id, DataProvider provider) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Supprimer'),
        content: const Text('Êtes-vous sûr de vouloir supprimer cette fiche?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          TextButton(
            onPressed: () async {
              await provider.deleteBeckEntry(id);
              Navigator.pop(context);
            },
            child: const Text('Supprimer', style: TextStyle(color: Color(0xFFF44336))),
          ),
        ],
      ),
    );
  }

  Widget _buildForm() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
        ),
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Nouvelle fiche',
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF2D3748),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, color: Color(0xFF718096)),
                  onPressed: () {
                    _resetForm();
                    setState(() => _showForm = false);
                  },
                ),
              ],
            ),
            const Text(
              'Identifiez et restructurez vos pensées',
              style: TextStyle(fontSize: 14, color: Color(0xFF718096)),
            ),
            const SizedBox(height: 24),

            _buildFormStep(1, 'Situation', 'Décrivez la situation', _situationController),
            _buildEmotionSelector(),
            _buildFormStep(2, 'Émotions', 'Anxiété, Peur, Tristesse...', _emotionsController,
                showStep: false),
            _buildIntensitySelector('Intensité', _emotionIntensity, (v) {
              setState(() => _emotionIntensity = v);
            }),
            _buildFormStep(3, 'Pensées automatiques', 'Quelles pensées ont traversé votre esprit?',
                _thoughtsController),
            _buildFormStep(4, 'Arguments POUR', 'Quels faits soutiennent cette pensée?',
                _evidenceForController, color: const Color(0xFFFF9800)),
            _buildFormStep(5, 'Arguments CONTRE', 'Quels faits contredisent cette pensée?',
                _evidenceAgainstController, color: const Color(0xFF4CAF50)),
            _buildFormStep(6, 'Pensée alternative', 'Une perspective plus équilibrée',
                _alternativeController, color: const Color(0xFF2196F3)),
            _buildFormStep(7, 'Résultat', 'Comment vous sentez-vous après?',
                _outcomeController, color: const Color(0xFF9C27B0)),
            _buildIntensitySelector('Nouvelle intensité', _outcomeIntensity, (v) {
              setState(() => _outcomeIntensity = v);
            }),

            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: _saveEntry,
                icon: const Icon(Icons.check_circle, size: 20),
                label: const Text(
                  'Enregistrer la fiche',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF4A90D9),
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 100),
          ],
        ),
      ),
    );
  }

  Widget _buildFormStep(
      int step, String title, String hint, TextEditingController controller,
      {Color color = const Color(0xFF4A90D9), bool showStep = true}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (showStep)
          Row(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(color: color, shape: BoxShape.circle),
                child: Center(
                  child: Text(
                    '$step',
                    style: const TextStyle(
                        color: Colors.white, fontWeight: FontWeight.w600),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Text(
                title,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFF2D3748),
                ),
              ),
            ],
          ),
        const SizedBox(height: 12),
        Container(
          decoration: BoxDecoration(
            color: const Color(0xFFF7FAFC),
            borderRadius: BorderRadius.circular(12),
          ),
          child: TextField(
            controller: controller,
            maxLines: 3,
            decoration: InputDecoration(
              border: InputBorder.none,
              contentPadding: const EdgeInsets.all(16),
              hintText: hint,
              hintStyle: const TextStyle(color: Color(0xFFA0AEC0)),
            ),
          ),
        ),
        const SizedBox(height: 20),
      ],
    );
  }

  Widget _buildEmotionSelector() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Émotions courantes:',
          style: TextStyle(fontSize: 12, color: Color(0xFF718096)),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: _commonEmotions.map((emotion) {
            final isSelected = _emotionsController.text.contains(emotion);
            return GestureDetector(
              onTap: () {
                setState(() {
                  if (isSelected) {
                    _emotionsController.text =
                        _emotionsController.text.replaceAll(emotion, '').replaceAll(', , ', ', ').trim();
                    if (_emotionsController.text.startsWith(', ')) {
                      _emotionsController.text = _emotionsController.text.substring(2);
                    }
                    if (_emotionsController.text.endsWith(', ')) {
                      _emotionsController.text = _emotionsController.text
                          .substring(0, _emotionsController.text.length - 2);
                    }
                  } else {
                    if (_emotionsController.text.isEmpty) {
                      _emotionsController.text = emotion;
                    } else {
                      _emotionsController.text += ', $emotion';
                    }
                  }
                });
              },
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 12),
                decoration: BoxDecoration(
                  color: isSelected ? const Color(0xFF4A90D9) : const Color(0xFFF7FAFC),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  emotion,
                  style: TextStyle(
                    fontSize: 13,
                    color: isSelected ? Colors.white : const Color(0xFF718096),
                  ),
                ),
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 16),
      ],
    );
  }

  Widget _buildIntensitySelector(String label, int value, Function(int) onChanged) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 13, color: Color(0xFF718096))),
            Text(
              '$value%',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: _getIntensityColor(value),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Container(
          height: 8,
          decoration: BoxDecoration(
            color: const Color(0xFFE2E8F0),
            borderRadius: BorderRadius.circular(4),
          ),
          child: FractionallySizedBox(
            alignment: Alignment.centerLeft,
            widthFactor: value / 100,
            child: Container(
              decoration: BoxDecoration(
                color: _getIntensityColor(value),
                borderRadius: BorderRadius.circular(4),
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [0, 25, 50, 75, 100].map((v) {
            final isSelected = v == value;
            return GestureDetector(
              onTap: () => onChanged(v),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 16),
                decoration: BoxDecoration(
                  color: isSelected ? _getIntensityColor(v) : const Color(0xFFF7FAFC),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '$v',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                    color: isSelected ? Colors.white : const Color(0xFF718096),
                  ),
                ),
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 20),
      ],
    );
  }

  @override
  void dispose() {
    _situationController.dispose();
    _emotionsController.dispose();
    _thoughtsController.dispose();
    _evidenceForController.dispose();
    _evidenceAgainstController.dispose();
    _alternativeController.dispose();
    _outcomeController.dispose();
    super.dispose();
  }
}
