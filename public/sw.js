// Removes the service worker of earlier versions. The app has no service worker
// now: it always comes from the network. No page registers this file. A browser
// that has the old service worker looks for a new sw.js at the old address when
// it opens the app. It gets this file, which deletes the kept files, removes
// itself and loads the open pages again. Do not delete this file: a browser
// that has the old service worker would then keep the old app.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => event.waitUntil(removeAll()));

async function removeAll() {
  // Other apps can be on the same origin (GitHub Pages): delete only the caches
  // of this app.
  const isOurs = (name) =>
    name === 'pdf' ||
    (name.startsWith('workbox-') && name.endsWith(self.registration.scope));
  const names = await caches.keys();
  await Promise.all(names.filter(isOurs).map((name) => caches.delete(name)));
  await self.registration.unregister();
  // The open pages are the old app, from the kept files. The address holds the
  // screen, so the reader stays there.
  const pages = await self.clients.matchAll({ type: 'window' });
  await Promise.all(
    pages.map((page) => page.navigate(page.url).catch(() => {})),
  );
}
