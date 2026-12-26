// Guarda o jogo inteiro no computador. Ao mudar qualquer arquivo, aumente a versão.
const V='infinda-6',F=['./','index.html','manifest.json','css/jogo.css','icons/icon-180.png','icons/icon-512.png',
 ...['dados','mapa','economia','mundo','som','desenho','janelas','principal'].map(f=>`js/${f}.js`),
 ...['londrina-400','londrina-900','nunito-500','nunito-800'].map(f=>`fonts/${f}.woff2`)];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(mare-funda|infinda)-/.test(n)&&n!=V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method=='GET'&&new URL(e.request.url).origin==location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
