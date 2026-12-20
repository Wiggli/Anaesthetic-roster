const CACHE_NAME = 'anaesthetic-night-roster-v88-386';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=88.386',
  './pwa-safe-area.css?v=88.386',
  './night-intelligence.css?v=88.386',
  './night-ai.css?v=88.386',
  './night-welcome.css?v=88.386',
  './theme-bootstrap.js?v=88.386',
  './domain-logic.js?v=88.386',
  './runtime-foundation.js?v=88.386',
  './app-core.js?v=88.386',
  './app-ui.js?v=88.386',
  './night-intelligence.js?v=88.386',
  './night-ai.js?v=88.386',
  './night-welcome.js?v=88.386',
  './manifest.webmanifest?v=88.386',
  './release.json',
  './release-history.json?v=88.386',
  './icon-192.png?v=88.386',
  './icon-512.png?v=88.386',
  './apple-touch-icon.png?v=88.386',
  './anaesthesia-header.jpg?v=88.386',
  './mater-dei-logo.png?v=88.386'
];

// Vite injects the fingerprinted React/CSS assets here at build time.
// Legacy app-shell URLs remain explicit so updates of installed 37.x PWAs
// keep the existing network and update semantics.
// 58.0 recovery refresh: reload the lean Night coverage presentation.
const BUILD_SHELL = (self.__WB_MANIFEST || []).map(entry => new URL(entry.url, self.registration.scope).href);

function isSupabaseLibrary(requestUrl) {
  return requestUrl.hostname === 'cdn.jsdelivr.net' &&
    requestUrl.pathname === '/npm/@supabase/supabase-js@2.105.0';
}

async function cacheHealth() {
  const cache = await caches.open(CACHE_NAME);
  const shell = APP_SHELL.concat(BUILD_SHELL);
  const checks = await Promise.all(shell.map(async url => ({
    url,
    present: Boolean(await cache.match(url))
  })));
  return checks.filter(item => !item.present).map(item => item.url);
}

async function repairCache() {
  const missing = await cacheHealth();
  if (!missing.length) return [];
  const cache = await caches.open(CACHE_NAME);
  const failed = [];
  for (const url of missing) {
    try {
      await cache.add(url);
    } catch (error) {
      failed.push(url);
    }
  }
  return failed;
}

self.addEventListener('install', event => {
  const shell = APP_SHELL.concat(BUILD_SHELL).map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(shell))
      .then(() => {
        // One-time recovery for the same-version 58.0 hotfix. A normal version
        // bump changes CACHE_NAME, so future releases return to explicit activation.
        if (CACHE_NAME === 'anaesthetic-night-roster-v58-0') return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      // GitHub Pages shares CacheStorage with other apps on this origin.
      .then(keys => Promise.all(keys
        .filter(key => key !== CACHE_NAME && /^anaesthetic-night-roster-v\d+(?:-\d+)+$/.test(key))
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'ACTIVATE_UPDATE') self.skipWaiting();
  if (event.data && event.data.type === 'GET_CACHE_VERSION') {
    const payload = { type: 'CACHE_VERSION', value: CACHE_NAME };
    if (event.ports && event.ports[0]) event.ports[0].postMessage(payload);
    else if (event.source) event.source.postMessage(payload);
  }
  if (event.data && (event.data.type === 'VERIFY_CACHE' || event.data.type === 'REPAIR_CACHE')) {
    const repair = event.data.type === 'REPAIR_CACHE';
    const work = (repair ? repairCache() : cacheHealth()).then(missing => {
      const payload = { type: 'CACHE_HEALTH', value: CACHE_NAME, missing, repaired: repair };
      if (event.ports && event.ports[0]) event.ports[0].postMessage(payload);
      else if (event.source) event.source.postMessage(payload);
    });
    if (event.waitUntil) event.waitUntil(work);
  }
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);

  // Supabase authentication, REST and Realtime traffic always stays on the
  // network. Only the fixed public client library is eligible for caching.
  if (requestUrl.origin !== self.location.origin && !isSupabaseLibrary(requestUrl)) return;

  if (isSupabaseLibrary(requestUrl)) {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
        if (response.ok || response.type === 'opaque') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }))
    );
    return;
  }

  // Release information is network-first so an installed app can describe
  // the incoming version before the waiting service worker is activated.
  if (requestUrl.pathname.endsWith('/release.json')) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put('./release.json', copy));
          }
          return response;
        })
        .catch(() => caches.match('./release.json'))
    );
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});

async function notificationAppWindows() {
  const scope = new URL(self.registration.scope);
  // An uncontrolled window on the same origin might belong to another app.
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  return windows.filter(client => {
    try {
      const url = new URL(client.url);
      return url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
    } catch (error) {
      return false;
    }
  });
}

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let payload = {};
    try {
      payload = event.data ? event.data.json() : {};
    } catch (error) {
      payload = {};
    }

    const windows = await notificationAppWindows();
    const visibleClient = windows.find(client => client.visibilityState === 'visible');
    const type = payload.type || 'chat';
    const messageType = type === 'roster'
      ? 'ROSTER_PUSH_RECEIVED'
      : type === 'access_request'
      ? 'ACCESS_REQUEST_PUSH_RECEIVED'
      : 'CHAT_PUSH_RECEIVED';

    if (visibleClient) {
      visibleClient.postMessage({
        type: messageType,
        conversationId: payload.conversation_id || '',
        rosterDate: payload.roster_date || ''
      });
      return;
    }

    try {
      if (self.navigator && self.navigator.setAppBadge) await self.navigator.setAppBadge();
    } catch (error) {}

    const title = payload.title || 'Night Roster';
    const options = {
      body: payload.body || (type === 'chat' ? 'New chat message' : 'Night Roster has an update'),
      icon: new URL('./icon-192.png?v=88.386', self.registration.scope).href,
      badge: new URL('./icon-192.png?v=88.386', self.registration.scope).href,
      tag: payload.tag || 'night-roster',
      renotify: true,
      data: {
        type,
        url: payload.url || new URL('./', self.registration.scope).href,
        conversationId: payload.conversation_id || '',
        rosterDate: payload.roster_date || ''
      }
    };

    await self.registration.showNotification(title, options);
  })());
});

function offerRosterAlertInPlace(client, rosterDate) {
  if (!rosterDate || typeof MessageChannel !== 'function') return Promise.resolve(false);
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const budget = 650;
    const finish = accepted => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(accepted);
    };
    const timer = setTimeout(() => finish(false), budget);
    channel.port1.onmessage = event => finish(event.data === 'roster-alert-accepted');
    try {
      client.postMessage({ type: 'OPEN_ROSTER_ALERT_IN_PLACE', rosterDate, expiresAt: Date.now() + budget }, [channel.port2]);
    } catch (error) {
      channel.port2.close();
      finish(false);
    }
  });
}

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const data = event.notification.data || {};
    const targetUrl = data.url || new URL('./', self.registration.scope).href;
    const windows = await notificationAppWindows();

    for (const client of windows) {
      if ('focus' in client) {
        if (data.type === 'roster' && await offerRosterAlertInPlace(client, data.rosterDate)) {
          await client.focus();
          return;
        }
        try {
          if ('navigate' in client) await client.navigate(targetUrl);
        } catch (error) {}
        await client.focus();
        client.postMessage({
          type: 'OPEN_APP_NOTIFICATION',
          conversationId: data.conversationId || '',
          rosterDate: data.rosterDate || '',
          notificationType: data.type || 'chat'
        });
        return;
      }
    }

    if (self.clients.openWindow) await self.clients.openWindow(targetUrl);
  })());
});
