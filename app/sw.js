// 에이블학원 앱 · 알림 받기용 서비스 워커
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || '에이블학원', {
    body: d.body || '',
    icon: 'assets/icon192.png',
    badge: 'assets/icon192.png',
    tag: d.tag || 'able-attend',
    renotify: true,
    data: { url: d.url || 'app.html' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || 'app.html', self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const hit = all.find(c => c.url.startsWith(self.registration.scope));
    if (hit) { await hit.focus(); return hit.navigate ? hit.navigate(url) : null; }
    return self.clients.openWindow(url);
  })());
});
