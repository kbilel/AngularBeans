import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:table_calendar/table_calendar.dart';
import 'package:intl/intl.dart';
import '../providers/data_provider.dart';

/// Calendar Screen - Monthly view of doses
/// Displays a calendar with dose information for each day

class CalendarScreen extends StatefulWidget {
  const CalendarScreen({super.key});

  @override
  State<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends State<CalendarScreen> {
  CalendarFormat _calendarFormat = CalendarFormat.month;
  DateTime _focusedDay = DateTime.now();
  DateTime? _selectedDay;

  @override
  Widget build(BuildContext context) {
    return Consumer<DataProvider>(
      builder: (context, provider, child) {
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
                      'Calendrier',
                      style: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF2D3748),
                      ),
                    ),
                    SizedBox(height: 5),
                    Text(
                      'Historique de vos doses',
                      style: TextStyle(
                        fontSize: 16,
                        color: Color(0xFF718096),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Legend
              _buildLegend(),
              const SizedBox(height: 16),

              // Calendar
              _buildCalendar(provider),
              const SizedBox(height: 16),

              // Month Stats
              _buildMonthStats(provider),
              const SizedBox(height: 100),
            ],
          ),
        );
      },
    );
  }

  Widget _buildLegend() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      padding: const EdgeInsets.all(16),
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
          const Text(
            'Légende des couleurs',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: Color(0xFF2D3748),
            ),
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 16,
            runSpacing: 8,
            children: [
              _buildLegendItem(const Color(0xFF4CAF50), '≤ 1 mg'),
              _buildLegendItem(const Color(0xFFFFC107), '1-2 mg'),
              _buildLegendItem(const Color(0xFFFF9800), '2-3 mg'),
              _buildLegendItem(const Color(0xFFF44336), '> 3 mg'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildLegendItem(Color color, String label) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: const TextStyle(
            fontSize: 12,
            color: Color(0xFF718096),
          ),
        ),
      ],
    );
  }

  Widget _buildCalendar(DataProvider provider) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      padding: const EdgeInsets.all(10),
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
      child: TableCalendar(
        firstDay: DateTime.utc(2020, 1, 1),
        lastDay: DateTime.now(),
        focusedDay: _focusedDay,
        calendarFormat: _calendarFormat,
        locale: 'fr_FR',
        selectedDayPredicate: (day) => isSameDay(_selectedDay, day),
        onDaySelected: (selectedDay, focusedDay) {
          setState(() {
            _selectedDay = selectedDay;
            _focusedDay = focusedDay;
          });
          _showDayDialog(context, provider, selectedDay);
        },
        onFormatChanged: (format) {
          setState(() {
            _calendarFormat = format;
          });
        },
        onPageChanged: (focusedDay) {
          _focusedDay = focusedDay;
        },
        calendarBuilders: CalendarBuilders(
          defaultBuilder: (context, day, focusedDay) {
            return _buildDayCell(provider, day, false);
          },
          todayBuilder: (context, day, focusedDay) {
            return _buildDayCell(provider, day, true);
          },
          selectedBuilder: (context, day, focusedDay) {
            return _buildDayCell(provider, day, false, isSelected: true);
          },
        ),
        headerStyle: const HeaderStyle(
          formatButtonVisible: false,
          titleCentered: true,
          titleTextStyle: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: Color(0xFF2D3748),
          ),
          leftChevronIcon: Icon(Icons.chevron_left, color: Color(0xFF4A90D9)),
          rightChevronIcon: Icon(Icons.chevron_right, color: Color(0xFF4A90D9)),
        ),
        daysOfWeekStyle: const DaysOfWeekStyle(
          weekdayStyle: TextStyle(
            color: Color(0xFF718096),
            fontWeight: FontWeight.w500,
          ),
          weekendStyle: TextStyle(
            color: Color(0xFF718096),
            fontWeight: FontWeight.w500,
          ),
        ),
      ),
    );
  }

  Widget _buildDayCell(DataProvider provider, DateTime day, bool isToday,
      {bool isSelected = false}) {
    final dateStr = DateFormat('yyyy-MM-dd').format(day);
    final dose = provider.getDose(dateStr);
    final note = provider.getNote(dateStr);

    Color? backgroundColor;
    if (dose != null) {
      if (dose.amount <= 1) {
        backgroundColor = const Color(0xFF4CAF50);
      } else if (dose.amount <= 2) {
        backgroundColor = const Color(0xFFFFC107);
      } else if (dose.amount <= 3) {
        backgroundColor = const Color(0xFFFF9800);
      } else {
        backgroundColor = const Color(0xFFF44336);
      }
    }

    return Container(
      margin: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: backgroundColor ?? (isSelected ? const Color(0xFF4A90D9) : null),
        shape: BoxShape.circle,
        border: isToday && backgroundColor == null
            ? Border.all(color: const Color(0xFF4A90D9), width: 2)
            : null,
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          Text(
            '${day.day}',
            style: TextStyle(
              color: backgroundColor != null || isSelected
                  ? Colors.white
                  : isToday
                      ? const Color(0xFF4A90D9)
                      : const Color(0xFF2D3748),
              fontWeight: isToday ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          if (note != null)
            Positioned(
              bottom: 4,
              child: Container(
                width: 6,
                height: 6,
                decoration: const BoxDecoration(
                  color: Color(0xFF2196F3),
                  shape: BoxShape.circle,
                ),
              ),
            ),
        ],
      ),
    );
  }

  void _showDayDialog(
      BuildContext context, DataProvider provider, DateTime day) {
    final dateStr = DateFormat('yyyy-MM-dd').format(day);
    final existingDose = provider.getDose(dateStr);
    final existingNote = provider.getNote(dateStr);

    final doseController = TextEditingController(
      text: existingDose?.amount.toString() ?? '',
    );
    final noteController = TextEditingController(
      text: existingNote?.content ?? '',
    );
    int mood = existingNote?.mood ?? 3;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => StatefulBuilder(
        builder: (context, setModalState) => Container(
          padding: EdgeInsets.only(
            bottom: MediaQuery.of(context).viewInsets.bottom,
          ),
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      DateFormat('EEEE d MMMM yyyy', 'fr_FR').format(day),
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

                // Dose Input
                const Text(
                  'Dose (mg)',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFF2D3748),
                  ),
                ),
                const SizedBox(height: 8),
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
                          controller: doseController,
                          keyboardType:
                              const TextInputType.numberWithOptions(decimal: true),
                          style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w600,
                            color: Color(0xFF2D3748),
                          ),
                          decoration: const InputDecoration(
                            border: InputBorder.none,
                            hintText: '0.00',
                          ),
                        ),
                      ),
                      const Text(
                        'mg',
                        style: TextStyle(
                          fontSize: 16,
                          color: Color(0xFF718096),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                // Mood Selector
                const Text(
                  'Humeur du jour',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFF2D3748),
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    _buildMoodButton(1, '😢', mood, (v) {
                      setModalState(() => mood = v);
                    }),
                    _buildMoodButton(2, '😕', mood, (v) {
                      setModalState(() => mood = v);
                    }),
                    _buildMoodButton(3, '😐', mood, (v) {
                      setModalState(() => mood = v);
                    }),
                    _buildMoodButton(4, '🙂', mood, (v) {
                      setModalState(() => mood = v);
                    }),
                    _buildMoodButton(5, '😊', mood, (v) {
                      setModalState(() => mood = v);
                    }),
                  ],
                ),
                const SizedBox(height: 20),

                // Note Input
                const Text(
                  'Note du jour',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFF2D3748),
                  ),
                ),
                const SizedBox(height: 8),
                Container(
                  decoration: BoxDecoration(
                    color: const Color(0xFFF7FAFC),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: TextField(
                    controller: noteController,
                    maxLines: 4,
                    decoration: const InputDecoration(
                      border: InputBorder.none,
                      contentPadding: EdgeInsets.all(16),
                      hintText: 'Comment vous êtes-vous senti aujourd\'hui?',
                      hintStyle: TextStyle(color: Color(0xFFA0AEC0)),
                    ),
                  ),
                ),
                const SizedBox(height: 24),

                // Save Button
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: () async {
                      final doseAmount = double.tryParse(doseController.text);
                      if (doseAmount != null && doseAmount >= 0) {
                        await provider.updateDose(dateStr, doseAmount);
                      }
                      if (noteController.text.isNotEmpty) {
                        await provider.updateNote(
                          dateStr,
                          noteController.text,
                          mood: mood,
                        );
                      }
                      Navigator.pop(context);
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Données enregistrées'),
                          backgroundColor: Colors.green,
                        ),
                      );
                    },
                    icon: const Icon(Icons.check_circle, size: 20),
                    label: const Text(
                      'Enregistrer',
                      style:
                          TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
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
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildMoodButton(
      int value, String emoji, int currentMood, Function(int) onTap) {
    final isSelected = value == currentMood;
    return GestureDetector(
      onTap: () => onTap(value),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFE6F0FA) : const Color(0xFFF7FAFC),
          borderRadius: BorderRadius.circular(12),
          border: isSelected
              ? Border.all(color: const Color(0xFF4A90D9), width: 2)
              : null,
        ),
        child: Text(emoji, style: const TextStyle(fontSize: 28)),
      ),
    );
  }

  Widget _buildMonthStats(DataProvider provider) {
    final now = DateTime.now();
    int monthDays = 0;
    double monthTotal = 0;

    provider.doses.forEach((date, dose) {
      final d = DateTime.parse(date);
      if (d.month == now.month && d.year == now.year) {
        monthDays++;
        monthTotal += dose.amount;
      }
    });

    final monthAvg = monthDays > 0 ? monthTotal / monthDays : 0.0;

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
          const Text(
            'Ce mois-ci',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF2D3748),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              _buildMonthStat('$monthDays', 'Jours'),
              const SizedBox(width: 8),
              _buildMonthStat(monthAvg.toStringAsFixed(2), 'Moy. mg/jour'),
              const SizedBox(width: 8),
              _buildMonthStat(monthTotal.toStringAsFixed(2), 'Total mg'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMonthStat(String value, String label) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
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
                fontSize: 11,
                color: Color(0xFF718096),
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}
