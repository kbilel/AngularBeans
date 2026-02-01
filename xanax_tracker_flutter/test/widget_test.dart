import 'package:flutter_test/flutter_test.dart';
import 'package:xanax_tracker_flutter/main.dart';

void main() {
  testWidgets('App launches successfully', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(const XanaxTrackerApp());

    // Wait for async operations
    await tester.pumpAndSettle();

    // Verify that the app title is displayed
    expect(find.text('Suivi Sevrage Xanax'), findsOneWidget);
  });

  testWidgets('Bottom navigation has 5 tabs', (WidgetTester tester) async {
    await tester.pumpWidget(const XanaxTrackerApp());
    await tester.pumpAndSettle();

    // Check that all navigation items exist
    expect(find.text('Accueil'), findsOneWidget);
    expect(find.text('Calendrier'), findsOneWidget);
    expect(find.text('Journal'), findsOneWidget);
    expect(find.text('TCC'), findsOneWidget);
    expect(find.text('Paramètres'), findsOneWidget);
  });
}
