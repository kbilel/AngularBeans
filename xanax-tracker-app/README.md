# Suivi Sevrage Xanax - Application Mobile

Application mobile pour le suivi du sevrage de Xanax (benzodiazépines). Permet de suivre les doses quotidiennes, documenter les sensations, et utiliser le tableau de Beck pour la thérapie cognitive comportementale (TCC).

## 📱 Fonctionnalités

### 1. Suivi des doses quotidiennes
- Enregistrement de la dose d'aujourd'hui et d'hier
- Statistiques (moyenne, min, max, nombre de jours)
- Interface simple et intuitive

### 2. Calendrier
- Vue mensuelle des doses prises
- Code couleur selon le niveau de dose:
  - 🟢 Vert: ≤ 1 mg
  - 🟡 Jaune: 1-2 mg
  - 🟠 Orange: 2-3 mg
  - 🔴 Rouge: > 3 mg
- Possibilité de modifier les doses passées

### 3. Journal (Notes)
- Notes quotidiennes sur votre ressenti
- Indicateur d'humeur (5 niveaux)
- Historique consultable

### 4. Tableau de Beck (TCC)
Le tableau de Beck est un outil de thérapie cognitive comportementale qui comprend:
1. **Situation** - Contexte de l'événement
2. **Émotions** - Ce que vous ressentez (intensité 0-100%)
3. **Pensées automatiques** - Vos premières pensées
4. **Arguments POUR** - Ce qui soutient la pensée
5. **Arguments CONTRE** - Ce qui contredit la pensée
6. **Pensée alternative** - Une perspective plus équilibrée
7. **Résultat** - Nouvelles émotions après réflexion

### 5. Sauvegarde des données
- **Export** - Sauvegardez toutes vos données en fichier JSON
- **Import** - Restaurez vos données sur un nouvel appareil
- Toutes les données sont stockées localement sur votre téléphone

## 🛠️ Installation et Génération de l'APK

### Prérequis
- Node.js 18+ installé
- npm ou yarn
- Compte Expo (gratuit) - https://expo.dev/signup

### Étapes pour générer l'APK

#### Option 1: Build local avec EAS (Recommandé)

```bash
# 1. Installer les dépendances
cd xanax-tracker-app
npm install

# 2. Installer EAS CLI globalement
npm install -g eas-cli

# 3. Se connecter à Expo
eas login

# 4. Configurer le projet (première fois uniquement)
eas build:configure

# 5. Générer l'APK (preview = APK direct)
eas build --platform android --profile preview
```

L'APK sera disponible en téléchargement sur https://expo.dev une fois le build terminé.

#### Option 2: Build avec Expo Go (pour tester)

```bash
# 1. Installer les dépendances
npm install

# 2. Démarrer le serveur de développement
npx expo start

# 3. Scanner le QR code avec l'app Expo Go sur votre téléphone
```

#### Option 3: Build APK local (nécessite Android SDK)

```bash
# 1. Installer les dépendances
npm install

# 2. Pré-build du projet Android
npx expo prebuild --platform android

# 3. Générer l'APK
cd android
./gradlew assembleRelease

# L'APK sera dans: android/app/build/outputs/apk/release/
```

## 📂 Structure du projet

```
xanax-tracker-app/
├── App.js                 # Point d'entrée principal
├── app.json               # Configuration Expo
├── eas.json               # Configuration EAS Build
├── package.json           # Dépendances
├── src/
│   ├── context/
│   │   └── DataContext.js # Gestion d'état global
│   ├── screens/
│   │   ├── HomeScreen.js      # Écran d'accueil (doses)
│   │   ├── CalendarScreen.js  # Calendrier
│   │   ├── NotesScreen.js     # Journal
│   │   ├── BeckTableScreen.js # Tableau de Beck
│   │   └── SettingsScreen.js  # Paramètres
│   └── utils/
│       └── storage.js     # Gestion stockage local
└── assets/                # Images et icônes
```

## 🔒 Confidentialité

- **Aucune donnée n'est envoyée sur Internet**
- Toutes les données sont stockées localement sur votre appareil
- L'export crée un fichier JSON que vous contrôlez entièrement
- Aucun compte ni connexion requis pour utiliser l'application

## ⚕️ Avertissement médical

Cette application est un **outil d'aide au suivi personnel** et **ne remplace en aucun cas un avis médical professionnel**.

- Consultez toujours votre médecin avant de modifier votre traitement
- Le sevrage des benzodiazépines doit être supervisé par un professionnel de santé
- En cas d'urgence, contactez les services médicaux

## 🤝 Support

En cas de problème avec l'application:
1. Vérifiez que vous avez la dernière version
2. Essayez de redémarrer l'application
3. Exportez vos données avant toute réinstallation

## 📋 Licence

Cette application est fournie gratuitement pour un usage personnel.
