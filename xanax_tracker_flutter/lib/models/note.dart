/// Model class for daily notes
/// Represents a journal entry for a specific day

class Note {
  final String date; // Format: YYYY-MM-DD
  final String content;
  final int mood; // 1-5 scale
  final DateTime updatedAt;

  Note({
    required this.date,
    required this.content,
    this.mood = 3,
    DateTime? updatedAt,
  }) : updatedAt = updatedAt ?? DateTime.now();

  /// Create Note from JSON map
  factory Note.fromJson(Map<String, dynamic> json) {
    return Note(
      date: json['date'] as String,
      content: json['content'] as String,
      mood: json['mood'] as int? ?? 3,
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'] as String)
          : DateTime.now(),
    );
  }

  /// Convert Note to JSON map
  Map<String, dynamic> toJson() {
    return {
      'date': date,
      'content': content,
      'mood': mood,
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  /// Create a copy with updated values
  Note copyWith({
    String? date,
    String? content,
    int? mood,
    DateTime? updatedAt,
  }) {
    return Note(
      date: date ?? this.date,
      content: content ?? this.content,
      mood: mood ?? this.mood,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  /// Get emoji for mood level
  String get moodEmoji {
    switch (mood) {
      case 1:
        return '😢';
      case 2:
        return '😕';
      case 3:
        return '😐';
      case 4:
        return '🙂';
      case 5:
        return '😊';
      default:
        return '😐';
    }
  }

  /// Get label for mood level
  String get moodLabel {
    switch (mood) {
      case 1:
        return 'Très mal';
      case 2:
        return 'Mal';
      case 3:
        return 'Moyen';
      case 4:
        return 'Bien';
      case 5:
        return 'Très bien';
      default:
        return 'Moyen';
    }
  }
}
