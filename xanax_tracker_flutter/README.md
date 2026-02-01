# Suivi Sevrage Xanax - Application Flutter

Application mobile Flutter pour le suivi du sevrage de Xanax (benzodiazépines). Permet de suivre les doses quotidiennes, documenter les sensations, et utiliser le tableau de Beck pour la thérapie cognitive comportementale (TCC).

## 📱 Télécharger l'APK

**L'APK est généré automatiquement par GitHub Actions!**

### Option 1: Télécharger depuis les Artifacts GitHub
1. Allez dans l'onglet **Actions** du repository
2. Cliquez sur le dernier workflow "Build Flutter APK" réussi (✅)
3. Descendez jusqu'à la section **Artifacts**
4. Téléchargez `SuiviSevrageXanax-APK`

### Option 2: Télécharger depuis les Releases
1. Allez dans l'onglet **Releases** du repository
2. Téléchargez le fichier `.apk` de la dernière release

## 📱 Fonctionnalités

### 1. Suivi des doses quotidiennes
- Enregistrement de la dose d'aujourd'hui et d'hier
- Statistiques automatiques (moyenne, min, max)
- Interface intuitive en français

### 2. Calendrier
- Vue mensuelle avec code couleur:
  - 🟢 Vert: ≤ 1 mg
  - 🟡 Jaune: 1-2 mg
  - 🟠 Orange: 2-3 mg
  - 🔴 Rouge: > 3 mg
- Cliquer sur un jour pour modifier les données
- Indicateur de note (point bleu)

### 3. Journal (Notes)
- Notes quotidiennes sur votre ressenti
- Sélecteur d'humeur (5 niveaux: 😢 → 😊)
- Historique consultable avec recherche

### 4. Tableau de Beck (TCC)
Outil de thérapie cognitive comportementale en 7 étapes:
1. **Situation** - Contexte de l'événement
2. **Émotions** - Ce que vous ressentez (0-100%)
3. **Pensées automatiques** - Vos premières pensées
4. **Arguments POUR** - Ce qui soutient la pensée
5. **Arguments CONTRE** - Ce qui contredit la pensée
6. **Pensée alternative** - Perspective équilibrée
7. **Résultat** - Nouvelles émotions après réflexion

### 5. Sauvegarde des données
- **Export** - Sauvegardez toutes vos données en JSON
- **Import** - Restaurez vos données sur un nouvel appareil
- Stockage 100% local sur votre téléphone

## 🛠️ Développement local

### Prérequis
- Flutter SDK 3.10+
- Android Studio ou VS Code avec extensions Flutter
- Java JDK 17+

### Installation

```bash
# Cloner le repository
git clone <repo-url>
cd xanax_tracker_flutter

# Installer les dépendances
flutter pub get

# Lancer en mode debug
flutter run

# Générer l'APK release
flutter build apk --release
```

### Structure du projet

```
xanax_tracker_flutter/
├── lib/
│   ├── main.dart              # Point d'entrée
│   ├── models/
│   │   ├── dose.dart          # Modèle dose
│   │   ├── note.dart          # Modèle note
│   │   └── beck_entry.dart    # Modèle entrée Beck
│   ├── providers/
│   │   └── data_provider.dart # Gestion d'état
│   ├── screens/
│   │   ├── home_screen.dart   # Écran d'accueil
│   │   ├── calendar_screen.dart
│   │   ├── notes_screen.dart
│   │   ├── beck_screen.dart
│   │   └── settings_screen.dart
│   └── services/
│       └── storage_service.dart
├── android/                   # Configuration Android
├── pubspec.yaml              # Dépendances
└── README.md
```

## 🔒 Confidentialité

- **Aucune donnée n'est envoyée sur Internet**
- Toutes les données sont stockées localement (SharedPreferences)
- L'export crée un fichier JSON que vous contrôlez
- Aucun compte ni connexion requis

## ⚕️ Avertissement médical

Cette application est un **outil d'aide au suivi personnel** et **ne remplace en aucun cas un avis médical professionnel**.

- Consultez toujours votre médecin avant de modifier votre traitement
- Le sevrage des benzodiazépines doit être supervisé par un professionnel
- En cas d'urgence, contactez les services médicaux

## 📦 Dépendances

- `provider` - Gestion d'état
- `shared_preferences` - Stockage local
- `table_calendar` - Calendrier
- `path_provider` - Accès système de fichiers
- `file_picker` - Sélection de fichiers
- `share_plus` - Partage de fichiers
- `intl` - Formatage des dates en français

## 🤝 Contribution

Les contributions sont les bienvenues! N'hésitez pas à:
- Signaler des bugs
- Proposer des améliorations
- Soumettre des pull requests

## 📋 Licence

Cette application est fournie gratuitement pour un usage personnel.
# Trigger build
