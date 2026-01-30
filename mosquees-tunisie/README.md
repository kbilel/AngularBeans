# 🕌 مساجد تونس - Mosquées de Tunisie

Application web responsive pour découvrir les mosquées en Tunisie, conçue comme une Progressive Web App (PWA) avec une expérience mobile native.

## 📱 Fonctionnalités

### Principales
- **Liste des mosquées** : Parcourez les mosquées historiques et modernes de Tunisie
- **Carte interactive** : Visualisez toutes les mosquées sur une carte Leaflet/OpenStreetMap
- **Horaires de prière** : Consultez les horaires des 5 prières quotidiennes
- **Recherche** : Trouvez une mosquée par nom ou ville
- **Filtres** : Filtrez les mosquées par gouvernorat (Tunis, Sfax, Sousse, Kairouan)
- **Géolocalisation** : Trouvez les mosquées les plus proches de vous

### PWA (Progressive Web App)
- **Installation** : Installez l'application sur votre téléphone comme une app native
- **Mode hors-ligne** : Accédez aux données même sans connexion internet
- **Notifications push** : Recevez des rappels pour les horaires de prière
- **Interface native** : Design mobile-first optimisé pour Android et iOS

## 🏗️ Structure du Projet

```
mosquees-tunisie/
├── index.html          # Page principale HTML5
├── manifest.json       # Configuration PWA
├── sw.js              # Service Worker pour le cache
├── css/
│   └── style.css      # Styles CSS responsive
├── js/
│   └── app.js         # Logique JavaScript
├── icons/
│   ├── icon-192.svg   # Icône 192x192
│   └── icon-512.svg   # Icône 512x512
└── README.md          # Documentation
```

## 🚀 Installation

### Méthode 1 : Serveur local
```bash
# Avec Python 3
python -m http.server 8000

# Avec Node.js (npx)
npx serve

# Avec PHP
php -S localhost:8000
```

Ouvrez `http://localhost:8000` dans votre navigateur.

### Méthode 2 : Installation PWA
1. Ouvrez l'application dans Chrome/Edge sur mobile
2. Appuyez sur le menu (⋮)
3. Sélectionnez "Ajouter à l'écran d'accueil"
4. L'application sera installée comme une app native

## 📍 Mosquées Incluses

L'application contient des données sur les principales mosquées tunisiennes :

| Ville | Mosquées |
|-------|----------|
| Tunis | Zitouna, Kasbah, Saheb Ettabaâ |
| Kairouan | Grande Mosquée (Okba), Trois Portes |
| Sfax | Grande Mosquée, Sidi Lakhmi |
| Sousse | Grande Mosquée, Ribat |
| Monastir | Mosquée Bourguiba |
| Mahdia | Grande Mosquée Fatimide |
| Djerba | Mosquée Fadhloun |
| Et plus... | |

## 🛠️ Technologies Utilisées

- **HTML5** : Structure sémantique et support PWA
- **CSS3** : 
  - Flexbox & Grid pour le layout
  - Variables CSS pour le thème
  - Media queries pour le responsive
  - Support dark mode
- **JavaScript (ES6+)** :
  - API Geolocation
  - Service Workers
  - LocalStorage
  - Fetch API
- **Leaflet.js** : Carte interactive
- **Font Awesome** : Icônes
- **Google Fonts** : Typographie arabe (Cairo, Amiri)

## 🎨 Design

### Palette de Couleurs
- **Primaire** : `#1a5f4a` (Vert islamique)
- **Secondaire** : `#c9a227` (Or)
- **Accent** : `#8b4513` (Marron)
- **Fond** : `#f5f5f5` (Gris clair)

### Responsive Breakpoints
- Mobile : < 480px
- Tablet : 480px - 768px
- Desktop : > 768px

## 🌐 Internationalisation

L'application supporte deux langues :
- **Arabe** (RTL - principal)
- **Français** (LTR)

## 📄 Licence

Ce projet est fourni à des fins éducatives et de démonstration.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
1. Fork le projet
2. Créer une branche (`git checkout -b feature/amelioration`)
3. Commit vos changements (`git commit -m 'Ajout d'une fonctionnalité'`)
4. Push sur la branche (`git push origin feature/amelioration`)
5. Ouvrir une Pull Request

## 📞 Contact

Pour toute question ou suggestion concernant l'application.

---

**بسم الله الرحمن الرحيم**

*Développé avec ❤️ pour la communauté tunisienne*
