/// Model class for dose entries
/// Represents a single day's medication dose

class Dose {
  final String date; // Format: YYYY-MM-DD
  final double amount;
  final String unit;
  final DateTime updatedAt;

  Dose({
    required this.date,
    required this.amount,
    this.unit = 'mg',
    DateTime? updatedAt,
  }) : updatedAt = updatedAt ?? DateTime.now();

  /// Create Dose from JSON map
  factory Dose.fromJson(Map<String, dynamic> json) {
    return Dose(
      date: json['date'] as String,
      amount: (json['amount'] as num).toDouble(),
      unit: json['unit'] as String? ?? 'mg',
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'] as String)
          : DateTime.now(),
    );
  }

  /// Convert Dose to JSON map
  Map<String, dynamic> toJson() {
    return {
      'date': date,
      'amount': amount,
      'unit': unit,
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  /// Create a copy with updated values
  Dose copyWith({
    String? date,
    double? amount,
    String? unit,
    DateTime? updatedAt,
  }) {
    return Dose(
      date: date ?? this.date,
      amount: amount ?? this.amount,
      unit: unit ?? this.unit,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}
