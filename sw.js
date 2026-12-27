/* BWE offline support: app files cached on install; painted art cached the first time it loads */
const V='bwe-949fce0e57',ART='art-2e361f50c7.json',CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png','favicon-64.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='bwe-art').map(k=>caches.delete(k)))).then(()=>caches.open('bwe-art')).then(c=>c.keys().then(rs=>Promise.all(rs.filter(q=>/\/art-[0-9a-f]+\.json/.test(q.url)&&!q.url.endsWith(ART)).map(q=>c.delete(q))))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.endsWith('version.json')){e.respondWith(fetch(r,{cache:'no-store'}));return;}
  if(r.mode==='navigate'){const fresh=new URL(r.url);fresh.searchParams.set('_',Date.now());e.respondWith(fetch(fresh,{cache:'no-store'}).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res;}).catch(()=>caches.match('index.html')));return;}
  if(/\/art-[0-9a-f]+\.json$/.test(u.pathname)){e.respondWith(caches.open('bwe-art').then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}))));return;}
  if(u.hostname==='storage.googleapis.com'){e.respondWith(caches.open('bwe-art').then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res;}))));return;}
  if(u.origin===location.origin)e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
});
