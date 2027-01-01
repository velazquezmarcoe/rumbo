// Guarda los juegos en el aparato para que abran sin internet. Con internet, siempre busca primero lo último publicado.
const V='rumbo-d215b431b4',A=["./", "llena/", "reto/", "arca/", "viaje/", "noe/", "jonas/", "reyes/", "sanson/", "ya/", "arca/app.webmanifest", "arca/preguntas.js", "compartir.js", "contacto.js", "iconos/arca-180.png", "iconos/arca-192.png", "iconos/arca-512.png", "iconos/arca-512m.png", "iconos/menu-viaje.jpg", "iconos/og-arca.jpg", "iconos/og-viaje.jpg", "iconos/rumbo-180.png", "iconos/rumbo-192.png", "iconos/rumbo-512.png", "iconos/rumbo-512m.png", "instalar.js", "mando.js", "medir.js", "privacidad.html", "viaje/app.js", "viaje/app.webmanifest", "viaje/dinamicas.js", "viaje/escenas.js", "viaje/juegos.js", "viaje/libro.js", "viaje/sonidos3.js", "viaje/viaje.js"];
// lo pesado (3D y sonidos) se guarda aparte, a medida que se usa, y no se vuelve a bajar en cada versión
const PES='rumbo-pesado',pesa=p=>/\.mp3$|three\.module|mundo3/.test(p);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rumbo-')&&x!==V&&x!=='rumbo-letras'&&x!==PES).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const lim=(p,ms)=>new Promise((s,n)=>{const t=setTimeout(n,ms);p.then(r=>{clearTimeout(t);s(r)},n)});
const base=p=>{const m=/\/(llena|reto|arca|viaje|noe|jonas|reyes|sanson|ya)(\/|$)/.exec(p);return m?m[1]+'/':'./'};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(/^fonts\.g/.test(u.hostname))return e.respondWith(caches.open('rumbo-letras').then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))));
 // el motor 3D no cambia entre versiones: si ya está guardado, no se vuelve a pedir
 if(u.origin===location.origin&&/three\.module/.test(u.pathname))return e.respondWith(caches.open(PES).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)e.waitUntil(c.put(r,x.clone()));return x}))));
 if(u.origin!==location.origin||/\.apk$/.test(u.pathname))return;
 e.respondWith(caches.open(pesa(u.pathname)?PES:V).then(c=>lim(r.mode==='navigate'?fetch(r.url,{cache:'no-cache'}).then(x=>x.redirected?fetch(r):x):fetch(r,{cache:'no-cache'}),4000).then(x=>{if(x.ok&&!x.redirected)e.waitUntil(c.put(r,x.clone()));return x}).catch(()=>c.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?c.match(base(u.pathname)):0)||fetch(r)))));
});
