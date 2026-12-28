/* Visitas y comentarios. Cuenta aparatos con un código al azar, sin nombres ni ubicación, y manda los comentarios al panel de Marco.
   PANEL: dirección del servicio. Vacía = no se mide nada y los comentarios salen por WhatsApp. */
(()=>{const PANEL='https://rumbo-panel.velazquez-marcoe.workers.dev',WA='5493735529113';
const crear=()=>{
 const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const cod=()=>{const a=new Uint8Array(20);crypto.getRandomValues(a);return[...a].map(x=>'0123456789abcdefghijklmnopqrstuv'[x&31]).join('')};
 const ua=navigator.userAgent,disp=/\bTV\b|BRAVIA|AFT[A-Z]|GoogleTV|SmartTV|SMART-TV|Tizen|Web0S|CrKey/i.test(ua)?'tv':/iPad|Tablet/i.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1||/Android/.test(ua)&&!/Mobile/.test(ua)?'tab':/Mobi|iPhone|Android/i.test(ua)?'cel':'pc';
 let en='web:inicio',S=null,cels=0,ant=Date.now(),toque=ant,ver=document.visibilityState!=='hidden',cola=null;
 const mide=()=>!!PANEL&&!self.PRUEBA&&!get('rumbo-nomedir',0)&&!navigator.globalPrivacyControl;
 const yo=()=>{let u=get('rumbo-id','');if(!/^[a-z0-9]{20}$/.test(u)){u=cod();put('rumbo-id',u)}return u};
 /* una sesión sigue si vuelven antes de media hora, también al pasar de un juego al otro */
 const ses=()=>{const n=Date.now();if(!S)S=get('rumbo-ses',null);if(!S||!S.l||!(n-S.ult<18e5)||S.ult>n+6e4){if(S&&S.l&&S.f)put('rumbo-pend',get('rumbo-pend',[]).concat(S).slice(-20));S={s:cod(),ini:n,ult:n,seg:0,l:{},c:[],f:1}}return S};
 const paso=()=>{const n=Date.now(),d=Math.min((n-ant)/1000,20);ant=n;if(!ver||n-toque>6e5||!mide())return;const s=ses();s.seg+=d;s.l[en]=(s.l[en]||0)+d;if(!s.c.includes(en))s.c.push(en);if(cels){const a=en.split(':')[0],m=s.m=s.m||{},x=m[a]=m[a]||[0,0];x[0]=Math.max(x[0],cels);x[1]+=d}s.ult=n;s.f=1;put('rumbo-ses',s)};
 const paq=s=>{const n=Date.now(),l={};s.c.forEach(k=>{if(s.l[k]>=1)l[k]=Math.round(s.l[k])});return JSON.stringify({u:yo(),s:s.s,en:s.en||en,disp,seg:Math.round(s.seg),hi:Math.round((n-s.ini)/1000),hu:Math.round((n-s.ult)/1000),l,...(s.m?{m:Object.fromEntries(Object.entries(s.m).map(([k,v])=>[k,[v[0],Math.round(v[1])]]))}:{})})};
 const post=(p,b)=>fetch(PANEL+p,{method:'POST',body:b,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'});
 const manda=()=>{if(!mide()||navigator.onLine===false)return;const s=ses();if(!s.f)return;s.en=en;const c=s.c;s.c=[];s.f=0;put('rumbo-ses',s);
  post('/t',paq({...s,c})).then(r=>{if(!r.ok&&r.status!==400)throw 0;viejas()}).catch(()=>{s.f=1;s.c=[...new Set(s.c.concat(c))];put('rumbo-ses',s)})};
 /* sesiones que quedaron sin mandar por falta de internet */
 const viejas=()=>{const L=get('rumbo-pend',[]),x=L[0];if(!x)return;put('rumbo-pend',L.slice(1));post('/t',paq({...x,c:Object.keys(x.l)})).then(r=>{if(!r.ok&&r.status!==400)throw 0}).catch(()=>put('rumbo-pend',[x].concat(get('rumbo-pend',[])).slice(0,20)))};
 const buzon=()=>{if(cola)return cola;if(!PANEL)return Promise.resolve(false);const una=()=>{const L=get('rumbo-buzon',[]);if(!L.length)return true;const{t,...o}=L[0];return post('/c',JSON.stringify({...o,hace:Math.max(0,Math.round((Date.now()-t)/1000))})).then(r=>{if(!r.ok&&r.status!==400)return false;put('rumbo-buzon',get('rumbo-buzon',[]).filter(x=>x.id!==o.id));return una()},()=>false)};
  return cola=Promise.resolve(una()).finally(()=>{cola=null})};
 const toca=()=>{const n=Date.now();if(n-toque>6e5)ant=n;toque=n};
 const vista=()=>{if(document.visibilityState==='hidden'){paso();ver=false;manda()}else{ver=true;ant=Date.now();toca();buzon()}};
 if(PANEL){document.addEventListener('visibilitychange',vista);addEventListener('pagehide',()=>{if(ver){paso();ver=false;manda()}});addEventListener('pageshow',()=>{ver=document.visibilityState!=='hidden'});addEventListener('online',()=>{buzon();manda()});
  setInterval(paso,5000);setInterval(manda,45000);setTimeout(()=>{if(mide())ses();manda();buzon()},1200)}
 return{ver:{"arca":"2.1","viaje":"1.10"},disp,toca,celus(n){if(n===cels)return;paso();cels=n},lugar(k){if(k===en)return;paso();en=k},borrador:{m:0,txt:'',pub:0,firma:''},
  escribe(o){const c={id:cod(),en,disp,...o,t:Date.now()};put('rumbo-buzon',get('rumbo-buzon',[]).concat(c).slice(-20));const L=()=>get('rumbo-buzon',[]).some(x=>x.id===c.id);return Promise.race([buzon().then(()=>L()?buzon():1),new Promise(s=>setTimeout(s,7000))]).then(()=>!L())},
  medir(v){if(v===undefined)return!get('rumbo-nomedir',0);put('rumbo-nomedir',v?0:1);if(!v)try{['rumbo-id','rumbo-ses','rumbo-pend'].forEach(k=>localStorage.removeItem(k));S=null}catch(e){}}}};
/* la trivia abierta adentro del viaje usa la misma cuenta */
let M=null;try{if(self!==top&&parent.MEDIR)M=Object.create(parent.MEDIR)}catch(e){}M=M||crear();
const AN=['Nos encantó','Estuvo bien','No tanto'],esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let alEnviar=null,mio='',ocup=0;
/* formulario: tocar, escribir, enviar. op: {t: título, go: clase del botón principal, cerrar, extra, ok(): al enviar} */
M.form=op=>{alEnviar=op.ok||null;mio=op.go||'';const B=M.borrador;return`<div class="cmf">${op.t?`<h2>${op.t}</h2>`:''}<p>${op.p||'Escribilo y tocá Enviar. Le llega a Marco, el autor.'}</p><div class="cmm" role="group" aria-label="Cómo la pasaron">${AN.map((t,i)=>`<button type="button" class="cmb" ${i||op.quieto?'':'data-f'} data-cm="m" data-v="${i+1}" aria-pressed="${B.m===i+1}">${t}</button>`).join('')}</div>
<textarea data-cm="txt" rows="3" maxlength="1000" placeholder="Escribí acá qué les gustó o qué cambiarían" aria-label="Tu comentario">${esc(B.txt)}</textarea>
<button type="button" class="cmb cmp" data-cm="pub" aria-pressed="${!!B.pub}">Se puede publicar</button><input data-cm="firma" maxlength="60" autocomplete="off" placeholder="Cómo firmarlo (opcional): nombre y ciudad" aria-label="Cómo firmarlo, opcional" value="${esc(B.firma)}" ${B.pub?'':'hidden'}>
<p class="cms" role="status">Lo envía una persona adulta. Sin nombres ni datos de chicos.</p><div class="row"><button type="button" class="btn ${mio}" data-cm="enviar">Enviar</button>${op.cerrar?`<button type="button" class="btn" data-a="close">Cerrar</button>`:''}</div>${op.extra||''}</div>`};
const css='.cmf{display:grid;gap:.7rem;justify-items:start;text-align:left}.cmf h2,.cmf p{margin:0}.cmm{display:flex;flex-wrap:wrap;gap:.5rem}.cmb{font:inherit;font-weight:700;font-size:1.05rem;line-height:1.2;min-height:44px;padding:.4rem .9rem;border-radius:.6rem;border:2px solid #15323b;background:#fff;color:#15323b;cursor:pointer}.cmb[aria-pressed=true]{background:#15323b;color:#fff}.cmb[aria-pressed=true]::before{content:"✓ "}.cmf textarea,.cmf input{display:block;width:100%;box-sizing:border-box;font-family:inherit;font-weight:500;font-size:max(16px,1.15rem);line-height:1.35;color:#15323b;background:#fff;border:2px solid #15323b;border-radius:.6rem;padding:.5rem .7rem;resize:vertical}.cmf input[hidden]{display:none}.cmf .cms{font-size:1rem}.cmf .cms.av{font-weight:800}.cmf .cmx{font-size:1rem;overflow-wrap:anywhere}.cmf .cmx a{color:inherit}.cmf :is(textarea,input,.cmb):focus-visible{outline:4px solid #e8502f;outline-offset:2px}';
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const AV='Lo envía una persona adulta. Sin nombres ni datos de chicos.',B=M.borrador,normal=f=>{const s=f.querySelector('.cms.av');if(s){s.textContent=AV;s.classList.remove('av')}},av=(f,t)=>{const s=f.querySelector('.cms');s.textContent=t;s.classList.add('av')};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.cm;if(k==='txt'||k==='firma'){B[k]=e.target.value;normal(e.target.closest('.cmf'))}M.toca()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cm]');if(!b)return;const f=b.closest('.cmf'),k=b.dataset.cm;
 if(k==='m'){const v=+b.dataset.v;B.m=B.m===v?0:v;f.querySelectorAll('[data-cm=m]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.v===B.m));normal(f)}
 if(k==='pub'){B.pub=B.pub?0:1;b.setAttribute('aria-pressed',!!B.pub);const i=f.querySelector('[data-cm=firma]');i.hidden=!B.pub}
 if(k!=='enviar'||ocup)return;const txt=B.txt.trim();if(!B.m&&txt.length<2){av(f,'Elegí una opción o escribí algo.');f.querySelector('textarea').focus();return}
 const o={m:B.m,txt,pub:B.pub,firma:B.pub?B.firma.trim():''},fin=(t,p)=>{ocup=0;Object.assign(B,{m:0,txt:'',pub:0,firma:''});if(f.isConnected){const c=f.querySelector('[data-a=close]');f.innerHTML=`<h2 tabindex="-1">${t}</h2><p role="status">${p}</p>${c?`<div class="row"><button type="button" class="btn ${mio}" data-f data-a="close">Seguir</button></div>`:''}`;(f.querySelector('button')||f.firstChild).focus()}if(alEnviar)alEnviar()};
 if(!PANEL){const a=document.createElement('a');a.href=`https://wa.me/${WA}?text=`+encodeURIComponent([o.m?AN[o.m-1]+'.':'',txt,o.pub?'Se puede publicar'+(o.firma?', firmado: '+o.firma:'')+'.':'No publicar.'].filter(Boolean).join('\n\n'));a.target='_blank';a.rel='noopener';a.click();fin('¡Gracias!','Se abre WhatsApp con tu mensaje. Solo falta mandarlo.');return}
 ocup=1;b.textContent='Enviando…';M.escribe(o).then(ok=>ok?fin('¡Gracias!','Tu comentario ya le llegó a Marco.'):fin('¡Gracias! Quedó guardado','Ahora no hay internet. Se envía solo cuando vuelva, no hace falta que hagas nada.'))});
for(const t of['pointerdown','keydown'])document.addEventListener(t,()=>M.toca(),{capture:true,passive:true});
self.MEDIR=M})();
