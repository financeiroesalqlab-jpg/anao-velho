// Service worker do Anão Velho: deixa o site instalável e abre mesmo sem internet.
// Rede primeiro (sempre a versão mais nova do site); a cópia guardada só é usada sem conexão.
// Nada do Supabase passa por aqui (outro domínio): fichas e campanhas vêm sempre do servidor.
const CACHE = 'anao-velho-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;
  ev.respondWith((async () => {
    try {
      // no-cache: confere com o servidor a cada vez (resposta curta se nada mudou), então nunca roda versão velha
      const res = await fetch(req.mode === 'navigate' ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(req, { cache: 'no-cache' }));
      if (res.ok && res.type === 'basic' && !url.hash.includes('access_token')) {
        const copy = res.clone();
        ev.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const page = await caches.match(new URL('./index.html', self.registration.scope).href) || await caches.match(self.registration.scope);
        if (page) return page;
      }
      throw err;
    }
  })());
});
