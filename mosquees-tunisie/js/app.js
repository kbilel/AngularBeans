/**
 * مساجد تونس - Mosquées de Tunisie
 * Application Mobile Responsive
 * 
 * Ce fichier contient toute la logique de l'application:
 * - Gestion des vues et navigation
 * - Données des mosquées tunisiennes
 * - Calcul des horaires de prière
 * - Intégration de la carte
 * - Fonctionnalités PWA
 */

// ========================================
// Configuration et Données
// ========================================

/**
 * Données des mosquées en Tunisie
 * Inclut les mosquées historiques et principales de chaque gouvernorat
 */
const mosquesData = [
    // Tunis
    {
        id: 1,
        name: "جامع الزيتونة",
        nameFr: "Mosquée Zitouna",
        city: "tunis",
        cityName: "تونس",
        address: "المدينة العتيقة، تونس",
        lat: 36.7992,
        lng: 10.1706,
        description: "جامع الزيتونة هو أقدم مسجد في تونس وأحد أهم المساجد في العالم الإسلامي. تأسس عام 732م ويعتبر مركزاً علمياً وثقافياً عريقاً.",
        image: "https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800",
        featured: true,
        capacity: 2000,
        hasParking: true,
        hasWomenSection: true
    },
    {
        id: 2,
        name: "جامع القصبة",
        nameFr: "Mosquée de la Kasbah",
        city: "tunis",
        cityName: "تونس",
        address: "ساحة القصبة، تونس",
        lat: 36.8003,
        lng: 10.1667,
        description: "جامع القصبة من أهم المساجد التاريخية في تونس، يقع في قلب المدينة بالقرب من ساحة الحكومة.",
        image: "https://images.unsplash.com/photo-1564769625392-651b89c75a77?w=800",
        featured: false,
        capacity: 1500,
        hasParking: false,
        hasWomenSection: true
    },
    {
        id: 3,
        name: "جامع صاحب الطابع",
        nameFr: "Mosquée Saheb Ettabaâ",
        city: "tunis",
        cityName: "تونس",
        address: "حي باب سويقة، تونس",
        lat: 36.8050,
        lng: 10.1650,
        description: "بني في القرن 19 ويتميز بعمارته العثمانية الجميلة ومئذنته المثمنة الشكل.",
        image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800",
        featured: true,
        capacity: 1200,
        hasParking: true,
        hasWomenSection: true
    },
    // القيروان
    {
        id: 4,
        name: "جامع عقبة بن نافع",
        nameFr: "Grande Mosquée de Kairouan",
        city: "kairouan",
        cityName: "القيروان",
        address: "المدينة العتيقة، القيروان",
        lat: 35.6828,
        lng: 10.1044,
        description: "يعد جامع عقبة بن نافع من أقدم المساجد في العالم الإسلامي، أسسه عقبة بن نافع عام 670م. وهو أحد مواقع التراث العالمي لليونسكو.",
        image: "https://images.unsplash.com/photo-1590076082890-a92e0183db93?w=800",
        featured: true,
        capacity: 5000,
        hasParking: true,
        hasWomenSection: true
    },
    {
        id: 5,
        name: "جامع الثلاثة أبواب",
        nameFr: "Mosquée des Trois Portes",
        city: "kairouan",
        cityName: "القيروان",
        address: "المدينة العتيقة، القيروان",
        lat: 35.6810,
        lng: 10.1030,
        description: "من أقدم المساجد في شمال أفريقيا، بني في القرن التاسع ويشتهر بواجهته المزخرفة.",
        image: "https://images.unsplash.com/photo-1564769625392-651b89c75a77?w=800",
        featured: false,
        capacity: 500,
        hasParking: false,
        hasWomenSection: true
    },
    // صفاقس
    {
        id: 6,
        name: "الجامع الكبير بصفاقس",
        nameFr: "Grande Mosquée de Sfax",
        city: "sfax",
        cityName: "صفاقس",
        address: "المدينة العتيقة، صفاقس",
        lat: 34.7400,
        lng: 10.7600,
        description: "الجامع الكبير بصفاقس من أهم المعالم الدينية في المدينة، يتميز بمعماره الأندلسي الجميل.",
        image: "https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800",
        featured: true,
        capacity: 2500,
        hasParking: true,
        hasWomenSection: true
    },
    {
        id: 7,
        name: "جامع سيدي لخمي",
        nameFr: "Mosquée Sidi Lakhmi",
        city: "sfax",
        cityName: "صفاقس",
        address: "حي سيدي لخمي، صفاقس",
        lat: 34.7350,
        lng: 10.7550,
        description: "مسجد تاريخي يعود للقرن الثامن عشر، يتميز بزخارفه الجميلة وقبته البارزة.",
        image: "https://images.unsplash.com/photo-1564769625392-651b89c75a77?w=800",
        featured: false,
        capacity: 800,
        hasParking: false,
        hasWomenSection: true
    },
    // سوسة
    {
        id: 8,
        name: "الجامع الكبير بسوسة",
        nameFr: "Grande Mosquée de Sousse",
        city: "sousse",
        cityName: "سوسة",
        address: "المدينة العتيقة، سوسة",
        lat: 35.8250,
        lng: 10.6380,
        description: "بني في القرن التاسع ميلادي، يتميز بأسلوبه المعماري الأغلبي الفريد.",
        image: "https://images.unsplash.com/photo-1590076082890-a92e0183db93?w=800",
        featured: true,
        capacity: 1800,
        hasParking: true,
        hasWomenSection: true
    },
    {
        id: 9,
        name: "جامع الرباط",
        nameFr: "Mosquée du Ribat",
        city: "sousse",
        cityName: "سوسة",
        address: "الرباط، سوسة",
        lat: 35.8280,
        lng: 10.6400,
        description: "مسجد تاريخي داخل رباط سوسة الشهير، يعود للقرن الثامن الميلادي.",
        image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800",
        featured: false,
        capacity: 600,
        hasParking: false,
        hasWomenSection: false
    },
    // المنستير
    {
        id: 10,
        name: "جامع بورقيبة",
        nameFr: "Mosquée Bourguiba",
        city: "monastir",
        cityName: "المنستير",
        address: "المنستير",
        lat: 35.7778,
        lng: 10.8261,
        description: "مسجد حديث يتميز بعمارته البيضاء الأنيقة وقبته الذهبية، بني في الثمانينات.",
        image: "https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800",
        featured: true,
        capacity: 3000,
        hasParking: true,
        hasWomenSection: true
    },
    // نابل
    {
        id: 11,
        name: "الجامع الكبير بنابل",
        nameFr: "Grande Mosquée de Nabeul",
        city: "nabeul",
        cityName: "نابل",
        address: "وسط المدينة، نابل",
        lat: 36.4561,
        lng: 10.7376,
        description: "المسجد الرئيسي في مدينة نابل، يتميز بمئذنته العالية وفنائه الواسع.",
        image: "https://images.unsplash.com/photo-1564769625392-651b89c75a77?w=800",
        featured: false,
        capacity: 1200,
        hasParking: true,
        hasWomenSection: true
    },
    // بنزرت
    {
        id: 12,
        name: "الجامع الكبير ببنزرت",
        nameFr: "Grande Mosquée de Bizerte",
        city: "bizerte",
        cityName: "بنزرت",
        address: "المدينة العتيقة، بنزرت",
        lat: 37.2744,
        lng: 9.8739,
        description: "مسجد تاريخي يعود للعهد العثماني، يقع في قلب المدينة القديمة.",
        image: "https://images.unsplash.com/photo-1590076082890-a92e0183db93?w=800",
        featured: false,
        capacity: 1000,
        hasParking: false,
        hasWomenSection: true
    },
    // قابس
    {
        id: 13,
        name: "جامع سيدي دريس",
        nameFr: "Mosquée Sidi Driss",
        city: "gabes",
        cityName: "قابس",
        address: "قابس",
        lat: 33.8814,
        lng: 10.0982,
        description: "من أقدم المساجد في الجنوب التونسي، يتميز بطرازه المعماري الصحراوي.",
        image: "https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800",
        featured: false,
        capacity: 700,
        hasParking: true,
        hasWomenSection: true
    },
    // جربة
    {
        id: 14,
        name: "جامع فضلون",
        nameFr: "Mosquée Fadhloun",
        city: "djerba",
        cityName: "جربة",
        address: "حومة السوق، جربة",
        lat: 33.8750,
        lng: 10.8570,
        description: "مسجد تقليدي في جزيرة جربة، يعكس العمارة الإباضية المميزة للجزيرة.",
        image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800",
        featured: true,
        capacity: 500,
        hasParking: true,
        hasWomenSection: true
    },
    // المهدية
    {
        id: 15,
        name: "الجامع الكبير بالمهدية",
        nameFr: "Grande Mosquée de Mahdia",
        city: "mahdia",
        cityName: "المهدية",
        address: "المدينة العتيقة، المهدية",
        lat: 35.5047,
        lng: 11.0622,
        description: "مسجد فاطمي تاريخي، بني في عهد الخليفة المهدي مؤسس الدولة الفاطمية.",
        image: "https://images.unsplash.com/photo-1564769625392-651b89c75a77?w=800",
        featured: true,
        capacity: 1500,
        hasParking: false,
        hasWomenSection: true
    }
];

/**
 * أوقات الصلاة (مثال لتونس العاصمة)
 * في التطبيق الحقيقي، يتم حسابها بناءً على الموقع
 */
const prayerTimes = {
    fajr: { name: "الفجر", nameFr: "Fajr", time: "05:45", icon: "fa-sun" },
    sunrise: { name: "الشروق", nameFr: "Lever", time: "07:15", icon: "fa-sun" },
    dhuhr: { name: "الظهر", nameFr: "Dhuhr", time: "12:35", icon: "fa-sun" },
    asr: { name: "العصر", nameFr: "Asr", time: "15:20", icon: "fa-cloud-sun" },
    maghrib: { name: "المغرب", nameFr: "Maghrib", time: "17:50", icon: "fa-moon" },
    isha: { name: "العشاء", nameFr: "Isha", time: "19:15", icon: "fa-moon" }
};

// ========================================
// Variables Globales
// ========================================

let map = null;
let markers = [];
let currentView = 'home';
let currentLanguage = 'ar';
let userLocation = { lat: 36.8065, lng: 10.1815 }; // Default: Tunis

// ========================================
// Initialisation de l'Application
// ========================================

/**
 * Point d'entrée principal de l'application
 * Initialise tous les composants après le chargement du DOM
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('🕌 Initialisation de l\'application Mosquées de Tunisie...');
    
    // Afficher l'écran de démarrage pendant 2 secondes
    setTimeout(() => {
        initApp();
    }, 2000);
});

/**
 * Initialise l'application après l'écran de démarrage
 */
function initApp() {
    // Cacher l'écran de démarrage
    const splashScreen = document.getElementById('splash-screen');
    splashScreen.classList.add('hidden');
    
    // Initialiser les composants
    initNavigation();
    initSearch();
    initPrayerTimes();
    initHome();
    initMap();
    
    // Demander la géolocalisation
    requestGeolocation();
    
    // Enregistrer le Service Worker
    registerServiceWorker();
    
    // Mettre à jour le compte à rebours chaque seconde
    setInterval(updateCountdown, 1000);
    
    console.log('✅ Application initialisée avec succès!');
}

// ========================================
// Navigation
// ========================================

/**
 * Initialise la navigation de l'application
 */
function initNavigation() {
    // Navigation inférieure
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewName = item.dataset.view;
            switchView(viewName);
            
            // Mettre à jour l'état actif
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Menu latéral
    const menuBtn = document.getElementById('menuBtn');
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    
    menuBtn.addEventListener('click', () => toggleMenu(true));
    menuOverlay.addEventListener('click', () => toggleMenu(false));
    
    // Éléments du menu
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewName = item.dataset.view;
            switchView(viewName);
            toggleMenu(false);
            
            // Mettre à jour l'état actif
            menuItems.forEach(m => m.classList.remove('active'));
            item.classList.add('active');
            
            // Synchroniser avec la nav inférieure
            document.querySelectorAll('.nav-item').forEach(nav => {
                nav.classList.toggle('active', nav.dataset.view === viewName);
            });
        });
    });
    
    // Liens "Voir tout"
    document.querySelectorAll('.see-all').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const viewName = link.dataset.view;
            switchView(viewName);
        });
    });
}

/**
 * Change la vue active
 * @param {string} viewName - Nom de la vue à afficher
 */
function switchView(viewName) {
    // Cacher toutes les vues
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Afficher la vue sélectionnée
    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) {
        targetView.classList.add('active');
        currentView = viewName;
        
        // Initialiser la carte si nécessaire
        if (viewName === 'map' && map) {
            setTimeout(() => map.invalidateSize(), 100);
        }
    }
}

/**
 * Ouvre/ferme le menu latéral
 * @param {boolean} open - True pour ouvrir, false pour fermer
 */
function toggleMenu(open) {
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    
    if (open) {
        sideMenu.classList.add('open');
        menuOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    } else {
        sideMenu.classList.remove('open');
        menuOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }
}

// ========================================
// Recherche
// ========================================

/**
 * Initialise la fonctionnalité de recherche
 */
function initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchBar = document.getElementById('searchBar');
    const searchInput = document.getElementById('searchInput');
    const closeSearch = document.getElementById('closeSearch');
    
    searchBtn.addEventListener('click', () => {
        searchBar.classList.add('active');
        searchInput.focus();
    });
    
    closeSearch.addEventListener('click', () => {
        searchBar.classList.remove('active');
        searchInput.value = '';
        renderMosquesList(mosquesData);
    });
    
    // Recherche en temps réel
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();
        const filtered = mosquesData.filter(mosque => 
            mosque.name.toLowerCase().includes(query) ||
            mosque.nameFr.toLowerCase().includes(query) ||
            mosque.cityName.includes(query)
        );
        renderMosquesList(filtered);
        
        // Basculer vers la liste des mosquées
        if (currentView !== 'mosques') {
            switchView('mosques');
        }
    });
}

// ========================================
// Horaires de Prière
// ========================================

/**
 * Initialise l'affichage des horaires de prière
 */
function initPrayerTimes() {
    // Grille des horaires (page d'accueil)
    const prayerGrid = document.getElementById('prayerGrid');
    prayerGrid.innerHTML = '';
    
    Object.entries(prayerTimes).forEach(([key, prayer]) => {
        const isActive = isCurrentPrayer(key);
        const item = document.createElement('div');
        item.className = `prayer-item ${isActive ? 'active' : ''}`;
        item.innerHTML = `
            <span class="name">${prayer.name}</span>
            <span class="time">${prayer.time}</span>
        `;
        prayerGrid.appendChild(item);
    });
    
    // Liste complète (page horaires)
    const prayerTimesFull = document.getElementById('prayerTimesFull');
    prayerTimesFull.innerHTML = '';
    
    Object.entries(prayerTimes).forEach(([key, prayer]) => {
        const isActive = isCurrentPrayer(key);
        const row = document.createElement('div');
        row.className = `prayer-row ${isActive ? 'active' : ''}`;
        row.innerHTML = `
            <div class="prayer-info">
                <div class="prayer-icon">
                    <i class="fas ${prayer.icon}"></i>
                </div>
                <span class="prayer-name">${prayer.name}</span>
            </div>
            <span class="prayer-time">${prayer.time}</span>
        `;
        prayerTimesFull.appendChild(row);
    });
    
    // Mettre à jour le bandeau
    updatePrayerBanner();
    
    // Mettre à jour les dates
    updateDates();
}

/**
 * Vérifie si c'est l'heure de prière actuelle
 * @param {string} prayerKey - Clé de la prière
 * @returns {boolean}
 */
function isCurrentPrayer(prayerKey) {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayerOrder = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const index = prayerOrder.indexOf(prayerKey);
    
    if (index === -1) return false;
    
    const currentPrayerTime = timeToMinutes(prayerTimes[prayerKey].time);
    const nextPrayerTime = index < prayerOrder.length - 1 
        ? timeToMinutes(prayerTimes[prayerOrder[index + 1]].time)
        : 24 * 60;
    
    return currentTime >= currentPrayerTime && currentTime < nextPrayerTime;
}

/**
 * Convertit une heure en minutes
 * @param {string} timeStr - Heure au format "HH:MM"
 * @returns {number}
 */
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

/**
 * Met à jour le bandeau des horaires de prière
 */
function updatePrayerBanner() {
    const nextPrayer = getNextPrayer();
    const nextPrayerEl = document.getElementById('nextPrayer');
    const nextPrayerTimeEl = document.getElementById('nextPrayerTime');
    
    if (nextPrayer) {
        nextPrayerEl.textContent = prayerTimes[nextPrayer].name;
        nextPrayerTimeEl.textContent = prayerTimes[nextPrayer].time;
    }
}

/**
 * Obtient la prochaine prière
 * @returns {string|null}
 */
function getNextPrayer() {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayerOrder = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    
    for (const prayer of prayerOrder) {
        if (timeToMinutes(prayerTimes[prayer].time) > currentTime) {
            return prayer;
        }
    }
    
    return 'fajr'; // Retourner Fajr du lendemain
}

/**
 * Met à jour le compte à rebours
 */
function updateCountdown() {
    const nextPrayer = getNextPrayer();
    if (!nextPrayer) return;
    
    const now = new Date();
    const [hours, minutes] = prayerTimes[nextPrayer].time.split(':').map(Number);
    
    let prayerDate = new Date();
    prayerDate.setHours(hours, minutes, 0, 0);
    
    // Si la prière est passée, c'est pour demain
    if (prayerDate < now) {
        prayerDate.setDate(prayerDate.getDate() + 1);
    }
    
    const diff = prayerDate - now;
    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);
    
    const countdownEl = document.getElementById('countdownTime');
    countdownEl.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Met à jour les dates affichées
 */
function updateDates() {
    const now = new Date();
    
    // Date grégorienne
    const gregorianOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    const gregorianDate = now.toLocaleDateString('ar-TN', gregorianOptions);
    document.querySelector('#gregorianDate span').textContent = gregorianDate;
    
    // Date hijri (approximation)
    // Dans un vrai projet, utiliser une bibliothèque comme Luxon avec le calendrier islamique
    const hijriDate = convertToHijri(now);
    document.querySelector('#hijriDate span').textContent = hijriDate;
}

/**
 * Convertit une date grégorienne en hijri (approximation)
 * @param {Date} date - Date grégorienne
 * @returns {string}
 */
function convertToHijri(date) {
    // Approximation simple - dans un vrai projet, utiliser une bibliothèque
    const hijriMonths = [
        'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
        'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان',
        'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
    ];
    
    // Calcul approximatif (pas précis à 100%)
    const gregorianYear = date.getFullYear();
    const gregorianMonth = date.getMonth();
    const gregorianDay = date.getDate();
    
    const jd = Math.floor((11 * gregorianYear + 3) / 30) + 354 * gregorianYear + 30 * gregorianMonth 
             - Math.floor((gregorianMonth - 1) / 2) + gregorianDay - 385;
    
    const hijriYear = Math.floor((30 * jd + 10646) / 10631);
    const month = Math.min(11, Math.floor((jd - 29 - Math.floor((11 * hijriYear + 3) / 30) - 354 * hijriYear) * 30 / 29));
    const day = jd - Math.floor((11 * hijriYear + 3) / 30) - 354 * hijriYear - Math.floor(month * 29 / 30) - 29;
    
    return `${Math.abs(day)} ${hijriMonths[Math.abs(month) % 12]} ${1446}`;
}

// ========================================
// Page d'Accueil
// ========================================

/**
 * Initialise la page d'accueil
 */
function initHome() {
    // Mosquées en vedette
    const featuredMosques = mosquesData.filter(m => m.featured);
    renderFeaturedMosques(featuredMosques);
    
    // Mosquées proches
    renderNearbyMosques(mosquesData.slice(0, 5));
    
    // Toutes les mosquées
    renderMosquesList(mosquesData);
    
    // Filtres
    initFilters();
}

/**
 * Affiche les mosquées en vedette
 * @param {Array} mosques - Liste des mosquées
 */
function renderFeaturedMosques(mosques) {
    const container = document.getElementById('featuredMosques');
    container.innerHTML = '';
    
    mosques.forEach(mosque => {
        const card = document.createElement('div');
        card.className = 'mosque-card';
        card.innerHTML = `
            <div class="mosque-card-image" style="background-image: url('${mosque.image}')"></div>
            <div class="mosque-card-content">
                <h3>${mosque.name}</h3>
                <p><i class="fas fa-location-dot"></i> ${mosque.cityName}</p>
            </div>
        `;
        card.addEventListener('click', () => showMosqueDetail(mosque));
        container.appendChild(card);
    });
}

/**
 * Affiche les mosquées proches
 * @param {Array} mosques - Liste des mosquées
 */
function renderNearbyMosques(mosques) {
    const container = document.getElementById('nearbyMosques');
    container.innerHTML = '';
    
    // Calculer les distances
    const withDistance = mosques.map(mosque => ({
        ...mosque,
        distance: calculateDistance(userLocation.lat, userLocation.lng, mosque.lat, mosque.lng)
    })).sort((a, b) => a.distance - b.distance);
    
    withDistance.slice(0, 5).forEach(mosque => {
        const item = document.createElement('div');
        item.className = 'mosque-list-item';
        item.innerHTML = `
            <div class="mosque-list-image" style="background-image: url('${mosque.image}')"></div>
            <div class="mosque-list-info">
                <h3>${mosque.name}</h3>
                <p class="location"><i class="fas fa-location-dot"></i> ${mosque.cityName}</p>
                <p class="distance"><i class="fas fa-route"></i> ${mosque.distance.toFixed(1)} كم</p>
            </div>
        `;
        item.addEventListener('click', () => showMosqueDetail(mosque));
        container.appendChild(item);
    });
}

/**
 * Affiche la liste complète des mosquées
 * @param {Array} mosques - Liste des mosquées
 */
function renderMosquesList(mosques) {
    const container = document.getElementById('mosquesList');
    container.innerHTML = '';
    
    if (mosques.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: var(--text-secondary);">لا توجد نتائج</p>';
        return;
    }
    
    mosques.forEach(mosque => {
        const item = document.createElement('div');
        item.className = 'mosque-list-item';
        item.innerHTML = `
            <div class="mosque-list-image" style="background-image: url('${mosque.image}')"></div>
            <div class="mosque-list-info">
                <h3>${mosque.name}</h3>
                <p class="location"><i class="fas fa-location-dot"></i> ${mosque.address}</p>
                <p class="distance"><i class="fas fa-users"></i> سعة ${mosque.capacity} مصلي</p>
            </div>
        `;
        item.addEventListener('click', () => showMosqueDetail(mosque));
        container.appendChild(item);
    });
}

/**
 * Initialise les filtres
 */
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Mettre à jour l'état actif
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Filtrer les mosquées
            const filter = btn.dataset.filter;
            let filtered = mosquesData;
            
            if (filter !== 'all') {
                filtered = mosquesData.filter(m => m.city === filter);
            }
            
            renderMosquesList(filtered);
        });
    });
}

// ========================================
// Détail d'une Mosquée
// ========================================

/**
 * Affiche les détails d'une mosquée
 * @param {Object} mosque - Données de la mosquée
 */
function showMosqueDetail(mosque) {
    const detailContent = document.getElementById('detailContent');
    detailContent.innerHTML = `
        <div class="detail-image" style="background-image: url('${mosque.image}')">
            <button class="back-btn" onclick="goBack()">
                <i class="fas fa-arrow-right"></i>
            </button>
        </div>
        <div class="detail-body">
            <h1>${mosque.name}</h1>
            <p class="location"><i class="fas fa-location-dot"></i> ${mosque.address}</p>
            <p class="description">${mosque.description}</p>
            
            <div class="mosque-features">
                <span class="feature"><i class="fas fa-users"></i> سعة ${mosque.capacity} مصلي</span>
                ${mosque.hasParking ? '<span class="feature"><i class="fas fa-car"></i> موقف سيارات</span>' : ''}
                ${mosque.hasWomenSection ? '<span class="feature"><i class="fas fa-female"></i> قسم للنساء</span>' : ''}
            </div>
            
            <div class="detail-actions">
                <button class="primary-btn" onclick="openDirections(${mosque.lat}, ${mosque.lng})">
                    <i class="fas fa-directions"></i>
                    الاتجاهات
                </button>
                <button class="secondary-btn" onclick="showOnMap(${mosque.lat}, ${mosque.lng})">
                    <i class="fas fa-map"></i>
                    عرض على الخريطة
                </button>
            </div>
        </div>
    `;
    
    switchView('detail');
}

/**
 * Retourne à la vue précédente
 */
function goBack() {
    switchView('home');
}

/**
 * Ouvre les directions vers une mosquée
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 */
function openDirections(lat, lng) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank');
}

/**
 * Affiche une mosquée sur la carte
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 */
function showOnMap(lat, lng) {
    switchView('map');
    if (map) {
        map.setView([lat, lng], 16);
    }
}

// ========================================
// Carte Interactive
// ========================================

/**
 * Initialise la carte Leaflet
 */
function initMap() {
    // Créer la carte centrée sur la Tunisie
    map = L.map('map').setView([36.8065, 10.1815], 8);
    
    // Ajouter la couche de tuiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Ajouter les marqueurs des mosquées
    addMosqueMarkers();
}

/**
 * Ajoute les marqueurs des mosquées sur la carte
 */
function addMosqueMarkers() {
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    
    mosquesData.forEach(mosque => {
        // Icône personnalisée
        const icon = L.divIcon({
            className: 'custom-marker',
            html: `<div class="mosque-marker"><i class="fas fa-mosque"></i></div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 40]
        });
        
        const marker = L.marker([mosque.lat, mosque.lng], { icon })
            .addTo(map)
            .bindPopup(`
                <div style="text-align: center; min-width: 150px;">
                    <h3 style="margin: 0 0 8px; font-size: 14px;">${mosque.name}</h3>
                    <p style="margin: 0; font-size: 12px; color: #666;">${mosque.cityName}</p>
                    <button onclick="showMosqueDetail(mosquesData.find(m => m.id === ${mosque.id}))" 
                            style="margin-top: 8px; padding: 6px 12px; background: #1a5f4a; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        التفاصيل
                    </button>
                </div>
            `);
        
        markers.push(marker);
    });
}

// ========================================
// Géolocalisation
// ========================================

/**
 * Demande la géolocalisation de l'utilisateur
 */
function requestGeolocation() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                
                // Mettre à jour les mosquées proches
                renderNearbyMosques(mosquesData);
                
                // Ajouter un marqueur pour la position de l'utilisateur
                if (map) {
                    L.marker([userLocation.lat, userLocation.lng], {
                        icon: L.divIcon({
                            className: 'user-marker',
                            html: '<div style="width: 20px; height: 20px; background: #4285f4; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>',
                            iconSize: [20, 20]
                        })
                    }).addTo(map).bindPopup('موقعك الحالي');
                }
                
                showToast('تم تحديد موقعك بنجاح');
            },
            (error) => {
                console.log('Géolocalisation non disponible:', error.message);
            }
        );
    }
}

/**
 * Calcule la distance entre deux points
 * @param {number} lat1 - Latitude du premier point
 * @param {number} lng1 - Longitude du premier point
 * @param {number} lat2 - Latitude du second point
 * @param {number} lng2 - Longitude du second point
 * @returns {number} Distance en kilomètres
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Convertit des degrés en radians
 * @param {number} deg - Valeur en degrés
 * @returns {number}
 */
function toRad(deg) {
    return deg * (Math.PI / 180);
}

// ========================================
// Notifications Toast
// ========================================

/**
 * Affiche une notification toast
 * @param {string} message - Message à afficher
 */
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.querySelector('.toast-message').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ========================================
// Service Worker (PWA)
// ========================================

/**
 * Enregistre le Service Worker pour les fonctionnalités PWA
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then((registration) => {
                console.log('✅ Service Worker enregistré:', registration.scope);
            })
            .catch((error) => {
                console.log('❌ Erreur Service Worker:', error);
            });
    }
}

// ========================================
// Exposer les fonctions globales
// ========================================

window.showMosqueDetail = showMosqueDetail;
window.goBack = goBack;
window.openDirections = openDirections;
window.showOnMap = showOnMap;
