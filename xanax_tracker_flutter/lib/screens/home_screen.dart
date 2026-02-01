import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';
import '../providers/data_provider.dart';

/// Home Screen - Main dose tracking interface
/// Allows users to log their daily Xanax doses

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _todayController = TextEditingController();
  final TextEditingController _yesterdayController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadExistingDoses();
  }

  void _loadExistingDoses() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final provider = context.read<DataProvider>();
      final todayDose = provider.getDose(provider.getToday());
      final yesterdayDose = provider.getDose(provider.getYesterday());

      if (todayDose != null) {
        _todayController.text = todayDose.amount.toString();
      }
      if (yesterdayDose != null) {
        _yesterdayController.text = yesterdayDose.amount.toString();
      }
    });
  }

  String _formatDate(String dateStr) {
    final date = DateTime.parse(dateStr);
    return DateFormat('EEEE d MMMM', 'fr_FR').format(date);
  }

  Future<void> _saveTodayDose() async {
    final amount = double.tryParse(_todayController.text);
    if (amount == null || amount < 0) {
      _showError('Veuillez entrer une dose valide (nombre positif)');
      return;
    }

    final provider = context.read<DataProvider>();
    await provider.updateDose(provider.getToday(), amount);
    _showSuccess('Dose de $amount mg enregistrée pour aujourd\'hui');
  }

  Future<void> _saveYesterdayDose() async {
    final amount = double.tryParse(_yesterdayController.text);
    if (amount == null || amount < 0) {
      _showError('Veuillez entrer une dose valide (nombre positif)');
      return;
    }

    final provider = context.read<DataProvider>();
    await provider.updateDose(provider.getYesterday(), amount);
    _showSuccess('Dose de $amount mg enregistrée pour hier');
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  void _showSuccess(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<DataProvider>(
      builder: (context, provider, child) {
        if (provider.isLoading) {
          return const Center(child: CircularProgressIndicator());
        }

        final stats = provider.getDoseStats();
        final today = provider.getToday();
        final yesterday = provider.getYesterday();

        return SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 40),
              // Header
              const Text(
                'Suivi Sevrage Xanax',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF2D3748),
                ),
              ),
              const SizedBox(height: 5),
              const Text(
                'Enregistrez vos doses quotidiennes',
                style: TextStyle(
                  fontSize: 16,
                  color: Color(0xFF718096),
                ),
              ),
              const SizedBox(height: 24),

              // Today's Dose Card
              _buildDoseCard(
                title: "Aujourd'hui",
                date: _formatDate(today),
                controller: _todayController,
                onSave: _saveTodayDose,
                color: const Color(0xFF4A90D9),
                icon: Icons.today,
              ),
              const SizedBox(height: 16),

              // Yesterday's Dose Card
              _buildDoseCard(
                title: 'Hier',
                date: _formatDate(yesterday),
                controller: _yesterdayController,
                onSave: _saveYesterdayDose,
                color: const Color(0xFF7B68EE),
                icon: Icons.history,
                hasBorder: true,
              ),
              const SizedBox(height: 16),

              // Statistics Card
              _buildStatsCard(stats),
              const SizedBox(height: 16),

              // Tips Card
              _buildTipsCard(),
              const SizedBox(height: 100),
            ],
          ),
        );
      },
    );
  }

  Widget _buildDoseCard({
    required String title,
    required String date,
    required TextEditingController controller,
    required VoidCallback onSave,
    required Color color,
    required IconData icon,
    bool hasBorder = false,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: hasBorder ? Border(left: BorderSide(color: color, width: 4)) : null,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 24),
              const SizedBox(width: 10),
              Text(
                title,
                style: const TextStyle(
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
              date,
              style: const TextStyle(
                fontSize: 14,
                color: Color(0xFF718096),
              ),
            ),
          ),
          Container(
            decoration: BoxDecoration(
              color: const Color(0xFFF7FAFC),
              borderRadius: BorderRadius.circular(12),
            ),
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: controller,
                    keyboardType: const TextInputType.numberWithOptions(decimal: true),
                    style: const TextStyle(
                      fontSize: 32,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF2D3748),
                    ),
                    decoration: const InputDecoration(
                      border: InputBorder.none,
                      hintText: '0.00',
                      hintStyle: TextStyle(color: Color(0xFF999999)),
                    ),
                  ),
                ),
                const Text(
                  'mg',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFF718096),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: onSave,
              icon: const Icon(Icons.check_circle, size: 20),
              label: const Text(
                'Enregistrer',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: color,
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

  Widget _buildStatsCard(Map<String, dynamic> stats) {
    return Container(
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
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Statistiques',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF2D3748),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              _buildStatItem('${stats['total']}', 'Jours enregistrés'),
              const SizedBox(width: 8),
              _buildStatItem(
                (stats['avg'] as double).toStringAsFixed(2),
                'Moyenne (mg)',
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              _buildStatItem(
                (stats['min'] as double).toStringAsFixed(2),
                'Min (mg)',
              ),
              const SizedBox(width: 8),
              _buildStatItem(
                (stats['max'] as double).toStringAsFixed(2),
                'Max (mg)',
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStatItem(String value, String label) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: const Color(0xFFF7FAFC),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: Color(0xFF4A90D9),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: const TextStyle(
                fontSize: 12,
                color: Color(0xFF718096),
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTipsCard() {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFFFFF9E6),
        borderRadius: BorderRadius.circular(16),
        border: const Border(
          left: BorderSide(color: Color(0xFFFFB347), width: 4),
        ),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.lightbulb, color: Color(0xFFFFB347), size: 24),
              SizedBox(width: 10),
              Text(
                'Conseil du jour',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFF2D3748),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          const Text(
            'Le sevrage progressif est la méthode la plus sûre. Réduisez votre dose '
            'de 5-10% toutes les 1-2 semaines selon les recommandations de votre médecin.',
            style: TextStyle(
              fontSize: 14,
              color: Color(0xFF718096),
              height: 1.5,
            ),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _todayController.dispose();
    _yesterdayController.dispose();
    super.dispose();
  }
}
