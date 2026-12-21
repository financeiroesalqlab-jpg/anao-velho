// Service worker do Anão Velho: deixa o site instalável, abre rápido no celular e funciona sem internet.
//
// Como fica rápido sem rodar versão velha:
// - Os scripts e o CSS são pedidos com "?v=<versão>" (ver index.html). Arquivo com versão nunca muda,
//   então sai direto da cópia guardada no aparelho, sem ir à rede (antes eram 32 consultas ao servidor a cada abertura).
// - A página (index.html) vem da rede, que é uma ida só; se a rede demorar mais que ESPERA, abre a cópia guardada
//   e a nova fica guardada para a próxima vez. Versão nova publicada = index novo = "?v=" novo = arquivos novos.
// - Na instalação, já guarda todos os arquivos da versão, para a primeira abertura seguinte não depender da rede.
// Nada do Supabase passa por aqui (outro domínio): fichas e campanhas vêm sempre do servidor.
// O nome do cache é trocado por tools/versao.js a cada versão; o activate apaga os caches antigos.
const CACHE = 'anao-velho-2.14.2';
const ESPERA = 2500;   // ms que a página espera pela rede antes de usar a cópia guardada

const guardar = async (req, res) => {
  if (res && res.ok && res.type === 'basic') await (await caches.open(CACHE)).put(req, res.clone());
  return res;
};

// lista os arquivos da versão a partir do próprio index.html e das fontes do CSS
async function arquivosDaVersao() {
  const base = self.registration.scope;
  const html = await (await fetch(base, { cache: 'no-cache' })).text();
  const urls = new Set([base]);
  for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) urls.add(new URL(m[1], base).href);
  const css = [...urls].find(u => /\/css\/style\.css/.test(u));
  if (css) {
    const txt = await (await fetch(css)).text();
    for (const m of txt.matchAll(/url\('?([^')]+)'?\)/g)) if (!m[1].startsWith('data:')) urls.add(new URL(m[1], css).href);
  }
  return [...urls];
}

self.addEventListener('install', ev => {
  self.skipWaiting();
  ev.waitUntil((async () => {
    try {
      const c = await caches.open(CACHE);
      await Promise.all((await arquivosDaVersao()).map(u => fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(u, r)).catch(() => {})));
    } catch (e) { /* sem rede na instalação: os arquivos entram no cache conforme forem usados */ }
  })());
});

self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;
  if (url.hash.includes('access_token') || url.search.includes('access_token')) return;

  // página: rede primeiro, mas sem esperar mais que ESPERA quando há cópia guardada
  if (req.mode === 'navigate') {
    ev.respondWith((async () => {
      const chave = new URL('./', self.registration.scope).href;
      const rede = fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }))
        .then(res => (url.pathname === new URL(chave).pathname || url.pathname.endsWith('/index.html')) ? guardar(chave, res) : res);
      ev.waitUntil(rede.catch(() => {}));
      const copia = await caches.match(chave);
      if (!copia) return rede;
      const tempo = new Promise(ok => setTimeout(() => ok(null), ESPERA));
      try { return (await Promise.race([rede, tempo])) || copia; } catch (e) { return copia; }
    })());
    return;
  }

  // arquivo com versão (?v=) e fontes: cópia guardada primeiro (não mudam)
  // (imagens não entram aqui: um retrato pode ser trocado com o mesmo nome)
  const fixo = url.searchParams.has('v') || /\/fonts\//.test(url.pathname);
  if (fixo) {
    ev.respondWith((async () => (await caches.match(req)) || guardar(req, await fetch(req)))());
    return;
  }

  // o resto (manifesto, ícones soltos etc.): cópia guardada na hora e atualiza por trás
  ev.respondWith((async () => {
    const copia = await caches.match(req, { ignoreSearch: true });
    const rede = fetch(new Request(req, { cache: 'no-cache' })).then(res => guardar(req, res));
    if (copia) { ev.waitUntil(rede.catch(() => {})); return copia; }
    return rede;
  })());
});
