/**
 * Service Worker pour مساجد تونس
 * Permet le fonctionnement hors-ligne et la mise en cache des ressources
 */

const CACHE_NAME = 'mosquees-tunisie-v1';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/app.js',
    '/manifest.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

const EXTERNAL_ASSETS = [
    'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Amiri:wght@400;700&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

/**
 * Installation du Service Worker
 * Met en cache les ressources statiques
 */
self.addEventListener('install', (event) => {
    console.log('[SW] Installation en cours...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Mise en cache des ressources statiques');
                
                // Mettre en cache les ressources locales
                const localCaching = cache.addAll(STATIC_ASSETS.map(url => {
                    return new Request(url, { cache: 'reload' });
                })).catch(err => {
                    console.log('[SW] Erreur cache local:', err);
                });
                
                // Mettre en cache les ressources externes (optionnel)
                const externalCaching = Promise.all(
                    EXTERNAL_ASSETS.map(url => {
                        return fetch(url)
                            .then(response => {
                                if (response.ok) {
                                    return cache.put(url, response);
                                }
                            })
                            .catch(err => {
                                console.log('[SW] Impossible de cacher:', url);
                            });
                    })
                );
                
                return Promise.all([localCaching, externalCaching]);
            })
            .then(() => {
                console.log('[SW] Installation terminée');
                return self.skipWaiting();
            })
    );
});

/**
 * Activation du Service Worker
 * Nettoie les anciens caches
 */
self.addEventListener('activate', (event) => {
    console.log('[SW] Activation en cours...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter(name => name !== CACHE_NAME)
                        .map(name => {
                            console.log('[SW] Suppression du cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => {
                console.log('[SW] Activation terminée');
                return self.clients.claim();
            })
    );
});

/**
 * Interception des requêtes
 * Stratégie: Cache First, puis réseau
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Ignorer les requêtes non-GET
    if (request.method !== 'GET') {
        return;
    }
    
    // Ignorer les requêtes Chrome-extension et autres
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    // Stratégie pour les tuiles de carte (Network First)
    if (url.hostname.includes('tile.openstreetmap.org')) {
        event.respondWith(networkFirst(request));
        return;
    }
    
    // Stratégie pour les images externes (Cache First)
    if (url.hostname.includes('unsplash.com') || url.hostname.includes('images.')) {
        event.respondWith(cacheFirst(request));
        return;
    }
    
    // Stratégie par défaut (Stale While Revalidate)
    event.respondWith(staleWhileRevalidate(request));
});

/**
 * Stratégie Cache First
 * Retourne le cache si disponible, sinon le réseau
 */
async function cacheFirst(request) {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        return cachedResponse;
    }
    
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        return new Response('Ressource non disponible hors-ligne', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

/**
 * Stratégie Network First
 * Essaie le réseau d'abord, puis le cache
 */
async function networkFirst(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        return new Response('Réseau non disponible', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

/**
 * Stratégie Stale While Revalidate
 * Retourne le cache immédiatement et met à jour en arrière-plan
 */
async function staleWhileRevalidate(request) {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await caches.match(request);
    
    // Lancer la mise à jour en arrière-plan
    const fetchPromise = fetch(request)
        .then((networkResponse) => {
            if (networkResponse.ok) {
                cache.put(request, networkResponse.clone());
            }
            return networkResponse;
        })
        .catch(() => {
            // Ignorer les erreurs réseau
        });
    
    // Retourner le cache si disponible, sinon attendre le réseau
    return cachedResponse || fetchPromise;
}

/**
 * Gestion des notifications push
 */
self.addEventListener('push', (event) => {
    if (!event.data) return;
    
    const data = event.data.json();
    
    const options = {
        body: data.body || 'وقت الصلاة قد حان',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-72.png',
        vibrate: [200, 100, 200],
        tag: data.tag || 'prayer-notification',
        renotify: true,
        actions: [
            {
                action: 'open',
                title: 'فتح التطبيق',
                icon: '/icons/icon-72.png'
            },
            {
                action: 'dismiss',
                title: 'إغلاق',
                icon: '/icons/icon-72.png'
            }
        ],
        data: {
            url: data.url || '/'
        }
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title || 'مساجد تونس', options)
    );
});

/**
 * Gestion des clics sur les notifications
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'dismiss') {
        return;
    }
    
    const urlToOpen = event.notification.data?.url || '/';
    
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((windowClients) => {
                // Chercher une fenêtre existante
                for (const client of windowClients) {
                    if (client.url === urlToOpen && 'focus' in client) {
                        return client.focus();
                    }
                }
                
                // Ouvrir une nouvelle fenêtre
                if (clients.openWindow) {
                    return clients.openWindow(urlToOpen);
                }
            })
    );
});

/**
 * Gestion de la synchronisation en arrière-plan
 */
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-favorites') {
        event.waitUntil(syncFavorites());
    }
});

/**
 * Synchronise les favoris quand la connexion est rétablie
 */
async function syncFavorites() {
    // Logique de synchronisation des données locales avec le serveur
    console.log('[SW] Synchronisation des favoris...');
}

/**
 * Message de log lors du démarrage
 */
console.log('[SW] Service Worker chargé - مساجد تونس');
