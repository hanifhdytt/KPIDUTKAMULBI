// Service worker: hanya untuk notifikasi (tidak menyimpan cache halaman).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('KPI Duta Kampus ULBI', {
  body: 'Ada peringatan absensi baru dari admin. Ketuk untuk melihat.',
  icon: 'logo-icon.png', tag: 'peringatan-absensi', renotify: true
})));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./#notif', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window' }).then(async list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (!w) return clients.openWindow(url);
    await w.focus();
    return w.navigate(url).catch(() => clients.openWindow(url));
  }));
});