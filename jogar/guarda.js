// Guarda o jogo no aparelho: com rede, sempre a versão nova; sem rede, a última que abriu.
const COFRE = 'forja-do-reino-jogo';
addEventListener('install', ev => { skipWaiting(); ev.waitUntil(caches.open(COFRE).then(c => c.addAll(['./', 'manifesto.webmanifest', '../arquivos/icone-192.png']))); });
addEventListener('activate', ev => ev.waitUntil(clients.claim()));
addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(fetch(ev.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(COFRE).then(c => c.put(ev.request, copia)); } return r; }).catch(() => caches.match(/\/index\.html$/.test(new URL(ev.request.url).pathname) ? './' : ev.request, { ignoreSearch: true })));
});
