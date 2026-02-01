/// Model class for Beck Cognitive Therapy entries
/// 
/// The Beck Thought Record is a CBT tool with 7 columns:
/// 1. Situation - Context of the event
/// 2. Emotions - Feelings and intensity (0-100%)
/// 3. Automatic Thoughts - Initial thoughts
/// 4. Evidence For - Supporting evidence
/// 5. Evidence Against - Contradicting evidence
/// 6. Alternative Thought - Balanced perspective
/// 7. Outcome - New emotions after reframing

class BeckEntry {
  final String id;
  final String date;
  final String situation;
  final String emotions;
  final int emotionIntensity; // 0-100
  final String automaticThoughts;
  final String evidenceFor;
  final String evidenceAgainst;
  final String alternativeThought;
  final String outcome;
  final int outcomeIntensity; // 0-100
  final DateTime createdAt;

  BeckEntry({
    String? id,
    required this.date,
    required this.situation,
    required this.emotions,
    this.emotionIntensity = 50,
    required this.automaticThoughts,
    this.evidenceFor = '',
    this.evidenceAgainst = '',
    this.alternativeThought = '',
    this.outcome = '',
    this.outcomeIntensity = 50,
    DateTime? createdAt,
  })  : id = id ?? DateTime.now().millisecondsSinceEpoch.toString(),
        createdAt = createdAt ?? DateTime.now();

  /// Create BeckEntry from JSON map
  factory BeckEntry.fromJson(Map<String, dynamic> json) {
    return BeckEntry(
      id: json['id'] as String?,
      date: json['date'] as String,
      situation: json['situation'] as String,
      emotions: json['emotions'] as String,
      emotionIntensity: json['emotionIntensity'] as int? ?? 50,
      automaticThoughts: json['automaticThoughts'] as String,
      evidenceFor: json['evidenceFor'] as String? ?? '',
      evidenceAgainst: json['evidenceAgainst'] as String? ?? '',
      alternativeThought: json['alternativeThought'] as String? ?? '',
      outcome: json['outcome'] as String? ?? '',
      outcomeIntensity: json['outcomeIntensity'] as int? ?? 50,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : null,
    );
  }

  /// Convert BeckEntry to JSON map
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'date': date,
      'situation': situation,
      'emotions': emotions,
      'emotionIntensity': emotionIntensity,
      'automaticThoughts': automaticThoughts,
      'evidenceFor': evidenceFor,
      'evidenceAgainst': evidenceAgainst,
      'alternativeThought': alternativeThought,
      'outcome': outcome,
      'outcomeIntensity': outcomeIntensity,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  /// Create a copy with updated values
  BeckEntry copyWith({
    String? id,
    String? date,
    String? situation,
    String? emotions,
    int? emotionIntensity,
    String? automaticThoughts,
    String? evidenceFor,
    String? evidenceAgainst,
    String? alternativeThought,
    String? outcome,
    int? outcomeIntensity,
    DateTime? createdAt,
  }) {
    return BeckEntry(
      id: id ?? this.id,
      date: date ?? this.date,
      situation: situation ?? this.situation,
      emotions: emotions ?? this.emotions,
      emotionIntensity: emotionIntensity ?? this.emotionIntensity,
      automaticThoughts: automaticThoughts ?? this.automaticThoughts,
      evidenceFor: evidenceFor ?? this.evidenceFor,
      evidenceAgainst: evidenceAgainst ?? this.evidenceAgainst,
      alternativeThought: alternativeThought ?? this.alternativeThought,
      outcome: outcome ?? this.outcome,
      outcomeIntensity: outcomeIntensity ?? this.outcomeIntensity,
      createdAt: createdAt ?? this.createdAt,
    );
  }
}
