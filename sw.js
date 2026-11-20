const V='njs-v5';
const SHELL=[
  '/',
  '/hi/',
  '/radha-naam-jap-counter/',
  '/ram-naam-jap-counter/',
  '/om-namah-shivaya-counter/',
  '/hanuman-mantra-counter/',
  '/gayatri-mantra-counter/',
  '/hare-krishna-counter/',
  '/waheguru-simran-counter/',
  '/brahma-muhurta-time/',
  '/mantra-calculator/',
  '/108-pradakshina-card/',
  '/sama-vritti-pranayama/',
  '/assets/style.css?v=4',
  '/assets/app.js?v=4',
  '/assets/lotus-64.png',
  '/favicon.svg',
  '/manifest.webmanifest'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  const u=new URL(r.url);
  // Stale-while-revalidate for static assets (instant load offline & on 3G)
  if(u.pathname.startsWith('/assets/')||u.pathname.endsWith('.svg')||u.pathname.endsWith('.png')||u.pathname.endsWith('.webmanifest')){
    e.respondWith(
      caches.match(r).then(cached=>{
        const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>cached);
        return cached||net;
      })
    );
    return;
  }
  // Network-first with cache fallback for HTML pages
  e.respondWith(
    fetch(r).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
      return res;
    }).catch(()=>caches.match(r).then(m=>m||caches.match('/')))
  );
});
