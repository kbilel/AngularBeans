import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/date_symbol_data_local.dart';

import 'providers/data_provider.dart';
import 'screens/home_screen.dart';
import 'screens/calendar_screen.dart';
import 'screens/notes_screen.dart';
import 'screens/beck_screen.dart';
import 'screens/settings_screen.dart';

/// Xanax Tracker - Suivi Sevrage Application (Flutter)
/// 
/// Main application entry point with navigation setup
/// Features:
/// - Daily dose tracking
/// - Calendar view with dose history
/// - Journal for daily notes
/// - Beck CBT thought record
/// - Data export/import

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize French locale for date formatting
  await initializeDateFormatting('fr_FR', null);
  
  runApp(const XanaxTrackerApp());
}

class XanaxTrackerApp extends StatelessWidget {
  const XanaxTrackerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (context) => DataProvider()..initialize(),
      child: MaterialApp(
        title: 'Suivi Sevrage Xanax',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF4A90D9),
            brightness: Brightness.light,
          ),
          useMaterial3: true,
          scaffoldBackgroundColor: const Color(0xFFF5F7FA),
          appBarTheme: const AppBarTheme(
            backgroundColor: Color(0xFFF5F7FA),
            elevation: 0,
          ),
        ),
        home: const MainScreen(),
      ),
    );
  }
}

/// Main Screen with Bottom Navigation
class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _currentIndex = 0;

  final List<Widget> _screens = const [
    HomeScreen(),
    CalendarScreen(),
    NotesScreen(),
    BeckScreen(),
    SettingsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.1),
              blurRadius: 12,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildNavItem(0, Icons.home_outlined, Icons.home, 'Accueil'),
                _buildNavItem(1, Icons.calendar_today_outlined,
                    Icons.calendar_today, 'Calendrier'),
                _buildNavItem(
                    2, Icons.book_outlined, Icons.book, 'Journal'),
                _buildNavItem(3, Icons.psychology_outlined, Icons.psychology,
                    'TCC'),
                _buildNavItem(4, Icons.settings_outlined, Icons.settings,
                    'Paramètres'),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(
      int index, IconData icon, IconData activeIcon, String label) {
    final isActive = _currentIndex == index;
    return InkWell(
      onTap: () => setState(() => _currentIndex = index),
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: isActive
            ? BoxDecoration(
                color: const Color(0xFF4A90D9).withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
              )
            : null,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              isActive ? activeIcon : icon,
              color: isActive ? const Color(0xFF4A90D9) : const Color(0xFF718096),
              size: 24,
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 11,
                fontWeight: isActive ? FontWeight.w600 : FontWeight.w500,
                color:
                    isActive ? const Color(0xFF4A90D9) : const Color(0xFF718096),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
