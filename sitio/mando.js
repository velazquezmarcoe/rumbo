/* La tele se maneja con el celular: muestra un código, el celular lo escanea y recibe los mismos botones que hay en pantalla.
   Con un solo celular, es un control para todo. Con dos o más, cada uno dice quién es, responde cuando le toca, y el primero maneja los menús.
   Los mensajes pasan por la sala del servicio de Marco (panel/src/sala.js), que no guarda nada. */
window.MANDO=(()=>{const PANEL='https://rumbo-panel.velazquez-marcoe.workers.dev';let dentro=false;try{dentro=self!==top}catch(e){dentro=true}
if(!PANEL||dentro||!self.WebSocket||!window.MEDIR||MEDIR.disp==='cel')return null;
/* QR (versión 4, corrección L, hasta 78 letras) */
const codigoQR=txt=>{const n=33,m=[...Array(n)].map(()=>Array(n).fill(null)),by=[...new TextEncoder().encode(txt)];if(by.length>78)return'';let b='0100'+by.length.toString(2).padStart(8,'0')+by.map(x=>x.toString(2).padStart(8,'0')).join('')+'0000';b=b.slice(0,640);b=b.padEnd(Math.ceil(b.length/8)*8,'0');const d=b.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;d.length<80;i++)d.push(i%2?17:236);
 const X=[],L=[];let v=1;for(let i=0;i<255;i++){X[i]=v;L[v]=i;v<<=1;if(v>255)v^=285}const mu=(a,c)=>a&&c?X[(L[a]+L[c])%255]:0;let g=[1];for(let i=0;i<20;i++){const h=Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mu(c,X[i])});g=h}const r=d.concat(Array(20).fill(0));for(let i=0;i<80;i++){const c=r[i];if(c)g.forEach((q,j)=>r[i+j]^=mu(q,c))}const cw=d.concat(r.slice(80));
 const ojo=(y,x)=>{for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const Y=y+i,Z=x+j;if(Y<0||Z<0||Y>=n||Z>=n)continue;m[Y][Z]=i>=0&&i<7&&j>=0&&j<7&&(i===0||i===6||j===0||j===6||i>1&&i<5&&j>1&&j<5)?1:0}};ojo(0,0);ojo(0,n-7);ojo(n-7,0);for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)m[26+i][26+j]=Math.max(Math.abs(i),Math.abs(j))===1?0:1;for(let i=8;i<n-8;i++)m[6][i]=m[i][6]=i%2?0:1;
 const f='111011111000100';for(let i=0;i<15;i++){const c=+f[i];const A=i<6?[8,i]:i<8?[8,i+1]:i===8?[7,8]:[14-i,8],B=i<7?[n-1-i,8]:[8,n-15+i];m[A[0]][A[1]]=c;m[B[0]][B[1]]=c}m[n-8][8]=1;
 const bits=cw.map(x=>x.toString(2).padStart(8,'0')).join('')+'0000000';let k=0,up=true;for(let x=n-1;x>0;x-=2){if(x===6)x--;for(let q=0;q<n;q++){const y=up?n-1-q:q;for(const z of[x,x-1])if(m[y][z]===null)m[y][z]=+bits[k++]^((y+z)%2===0?1:0)}up=!up}
 let p='';m.forEach((f,y)=>f.forEach((c,x)=>{if(c)p+=`M${x+3} ${y+3}h1v1h-1z`}));return`<svg viewBox="0 0 39 39" shape-rendering="crispEdges" role="img" aria-label="Código QR para abrir el juego en el celular"><path d="M0 0h39v39H0z" fill="#fff"/><path d="${p}" fill="#000"/></svg>`};

const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',azar=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>AB[x&31]).join('');
const lee=()=>{try{return JSON.parse(sessionStorage.getItem('rumbo-mando'))}catch(e){return null}},pon=v=>{try{sessionStorage.setItem('rumbo-mando',JSON.stringify(v))}catch(e){}};
let M=lee(),ws=null,cels=0,esp=1000,caja=null,foco=null,num=0,ult='',els=[],antes=[],sucio=0,viva=0,L=[],visto1='';const dado={};
const DIR=new URL('control/',document.currentScript.src).href;
const css=document.createElement('style');css.textContent='.mdo{position:fixed;inset:0;z-index:9999;background:#06222af2;display:grid;place-items:center;overflow:auto;padding:16px}.mdo>div{background:#fff;color:#15323b;border-radius:18px;padding:1.4rem 1.6rem;display:grid;grid-template-columns:auto minmax(0,1fr);gap:1rem 1.8rem;align-items:center;max-width:min(66rem,100%);font:600 clamp(17px,3.1vh,30px)/1.35 Nunito,system-ui,sans-serif}.mdo>div>div{min-width:0;overflow-wrap:anywhere}.mdo svg{display:block;width:min(58vh,40vw);height:auto}.mdo h2{font:800 1.6em/1.1 "Baloo 2",Nunito,system-ui,sans-serif;margin:0 0 .5rem;color:inherit}.mdo p{margin:.4rem 0}.mdo ol{margin:.4rem 0;padding-left:1.3em}.mdo .mdok{font:800 1.8em/1 "Baloo 2",system-ui,sans-serif;letter-spacing:.12em}.mdo button{font:800 1em/1 "Baloo 2",system-ui,sans-serif;border:0;border-radius:.7rem;background:#e8502f;color:#fff;padding:.8rem 1.5rem;margin-top:.6rem;cursor:pointer}.mdo button:focus-visible{outline:4px solid #15323b;outline-offset:3px}.mdc{position:fixed;right:10px;bottom:5px;z-index:50;background:#15323be6;color:#fff;border-radius:99px;padding:.1rem .7rem;font:700 .85rem/1.5 Nunito,system-ui,sans-serif;pointer-events:none}.mdc[hidden]{display:none}@media(max-width:640px){.mdo>div{grid-template-columns:minmax(0,1fr);justify-items:center}.mdo svg{width:min(15rem,60vw)}}';document.head.append(css);
const chapa=document.createElement('div');chapa.className='mdc';chapa.hidden=true;const muestra=()=>{chapa.hidden=!cels;MEDIR.celus(cels);chapa.textContent=cels===1?'1 celular conectado':cels+' celulares conectados';if(!chapa.isConnected&&document.body)document.body.append(chapa)};
/* qué se ve ahora: la trivia abierta adentro del viaje, un cartel o la pantalla */
const doc=()=>{const f=document.getElementById('tv');if(f&&!f.hidden)try{const d=f.contentDocument;if(d&&d.getElementById('app'))return d}catch(e){}return document};
const raiz=d=>{const m=d.getElementById('md');return m&&!m.hidden?m:d.getElementById('app')};
const limpio=t=>String(t||'').replace(/\s+/g,' ').trim();
const foto=()=>{const d=doc(),r=raiz(d);if(!r)return null;els=[];const b=[];
 for(const e of r.querySelectorAll('button,a.btn,input,textarea')){if(e.disabled||e.tabIndex<0||!e.getClientRects().length||/^(full|mando|comparte|instala)$/.test(e.dataset.a||'')||e.target==='_blank'||getComputedStyle(e).visibility==='hidden'||b.length>=60)continue;
  const tx=e.tagName==='INPUT'||e.tagName==='TEXTAREA',c=e.classList,D=e.dataset,G=e.closest('[data-gr]'),sm=[...e.querySelectorAll('small')].map(x=>limpio(x.innerText)).filter(Boolean).join(' · '),
   sin=()=>{const y=e.cloneNode(true);y.querySelectorAll('small,svg,.tel').forEach(z=>z.remove());return y.textContent},
   x=limpio(tx?e.getAttribute('aria-label')||e.placeholder:D.ml||(c.contains('op')?e.innerText:e.getAttribute('aria-label')||(sm?sin():e.innerText))).slice(0,160);if(!x)continue;
  const u=tx?'':D.ms!==undefined?D.ms:!D.ml&&!e.getAttribute('aria-label')?sm.slice(0,120):'';
  els.push(e);b.push({i:els.length-1,x,a:D.a||'',...(u?{u}:{}),...(G?{G:G.dataset.gr,A:G.dataset.ga}:{}),...(tx?{k:'t',v:e.value.slice(0,1000),m:e.maxLength>0?Math.min(e.maxLength,1000):200,g:e.tagName==='TEXTAREA'?1:0}:{k:c.contains('op')?'o':c.contains('big')||c.contains('go')||e.id==='nx'||c.contains('main')?'p':'b',s:e.getAttribute('aria-pressed')==='true'?1:0})})}
 const q=r.querySelector('.qq'),h=[...(q||r).querySelectorAll('h1,h2,.kw,.ask,.ref,.name,p.cen')].filter(e=>e.getClientRects().length).map(e=>limpio(e.innerText)).filter(Boolean),w=limpio((r.querySelector('.who')||{}).innerText);
 return{q:h.slice(0,3).join('\n').slice(0,500),w:w.slice(0,120),b,m:r.id==='md'?1:0}};
/* quién es cada celular: M.g[celular]={o: orden de llegada, p: jugador, n: nombre, s: solo mira, v: última vez}; M.an = el que maneja */
const juego=()=>{try{return doc().defaultView.JUEGO||null}catch(e){return null}},G=()=>M.g=M.g||{},sueltos=()=>Date.now()-9000;
const act=()=>Object.keys(G()).filter(i=>L.includes(i)||G()[i].v>sueltos()).sort((a,b)=>G()[a].o-G()[b].o);
const varios=()=>act().length>1,jefe=()=>{const a=act();return a.includes(M.an)?M.an:a[0]};
const llega=(l,nuevo)=>{const g=G(),n=Date.now();for(const i of L)if(!l.includes(i)&&g[i])g[i].v=n;for(const i of l){if(!g[i])g[i]={o:M.o=(M.o||0)+1,p:'',n:'',s:0};g[i].v=n}L=l;if(!M.an||!g[M.an])M.an=l[0]||'';if(nuevo)delete dado[nuevo];pon(M)};
/* el jugador de un celular en la pantalla actual: por código, o por nombre al pasar de un juego al otro */
const suyo=(i,P)=>{const g=G()[i];if(!g||!g.p)return null;const x=P.find(p=>p.id===g.p);if(x)g.n=x.n;return x||P.find(p=>p.n===g.n)||null},dueno=(p,P)=>act().find(i=>{const x=suyo(i,P);return x&&x.id===p.id});
const nomb=i=>{const g=G()[i]||{};return g.n||(g.o===1?'el primer celular':'el celular '+(act().indexOf(i)+1))};
/* a quién le falta responder desde este celular: primero lo suyo; el que maneja responde también por quienes no tienen celular */
const pend=(i,P,q)=>{const yo=suyo(i,P),an=!varios()||jefe()===i;return P.map((p,k)=>({p,k})).filter(({p,k})=>q.r[k]===null&&(yo&&p.id===yo.id||an&&!dueno(p,P))).sort((a,b)=>(yo&&b.p.id===yo.id?1:0)-(yo&&a.p.id===yo.id?1:0))};
const lista=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1');
const para=(i,f,J,P)=>{const V=varios(),an=!V||jefe()===i,g=G()[i],yo=suyo(i,P),q=J&&J.preg?J.preg():null,B={a:[i],n:num,c:act().length,an:an?1:0,jf:V&&!an?nomb(jefe()):'',yo:V?(yo?{n:yo.n,a:yo.a,e:yo.e}:g.n?{n:g.n,a:'',e:''}:null):null};
 if(V&&an){B.ge=act().filter(x=>x!==i).map(x=>({i:x,n:nomb(x)}));if(M.pi&&act().includes(M.pi)&&M.pi!==i)B.pi={i:M.pi,n:nomb(M.pi)}}
 if(V&&J&&!g.p&&!g.s)return{t:'qn',...B,l:P.filter(p=>!dueno(p,P)&&!/^Jugador \d+$/.test(p.n)).map(p=>({p:p.id,n:p.n,a:p.a})),ab:J.suelto()?1:0};
 const her=f.b.filter(x=>x.k==='b'&&/^(read|half|swap|cierra)$/.test(x.a));
 if(q){const T=P[q.t],hecho=q.pk!==null;
  if(!hecho){const F=q.r?P.filter((p,k)=>q.r[k]===null).map(p=>p.n):[];
   if(q.r){const l=pend(i,P,q),x=l[0];if(x)return{t:'op',...B,k:q.k,j:x.k,pa:V||P.length>1?{n:x.p.n,a:x.p.a}:null,mio:yo&&x.p.id===yo.id?1:0,ops:q.ops,b:an?her:[]};
    return{t:'es',...B,ti:yo?'¡Respuesta enviada!':'Están respondiendo',su:F.length?(F.length>1?'Faltan ':'Falta ')+lista(F.slice(0,4))+'.':'',b:an?her:[]}}
   const d=dueno(T,P),resp=d||jefe();
   if(!V||i===resp||an&&g.f===q.k)return{t:'op',...B,k:q.k,j:q.t,pa:V||P.length>1?{n:T.n,a:T.a}:null,mio:yo&&T.id===yo.id?1:0,ops:q.ops,b:her};
   return{t:'es',...B,ti:'Le toca a '+T.n,ta:T.a,su:'La pregunta está en la tele.',b:an?[...her.filter(x=>x.a==='read'),{i:-1,x:'Responder por '+T.n,k:'b',a:'por',K:q.k}]:[]}}
  const mia=q.r?(yo?q.r[P.indexOf(yo)]:undefined):(!V||yo&&yo.id===T.id||an&&!dueno(T,P))?q.pk:undefined,r=mia===undefined?(q.pk===0?'v':''):mia===0?'si':'no';
  return{t:'re',...B,r,qn:!q.r&&T?T.n:'',ti:r==='si'?(yo&&(q.r||yo.id===T.id)?'¡Muy bien, '+yo.n+'!':'¡Muy bien, '+T.n+'!'):r==='no'?(q.r&&mia===null||!q.r&&q.pk===-1?'Se acabó el tiempo':'¡Casi! La próxima sale'):q.r?'Miren quién acertó':q.pk===0?'¡Acertó '+T.n+'!':'Esta vez no salió',bi:q.bien,ci:q.cita,sg:an||!q.r&&dueno(T,P)===i?q.sig:''}}
 if(an)return{t:'ve',...B,...f};
 const tu=J&&J.turno?J.turno():'';if(tu&&yo&&tu===yo.n)return{t:'ve',...B,...f,w:'¡Te toca a vos!'};
 const ed=yo&&J&&J.edita?J.edita():0;
 if(ed)return{t:'es',...B,ti:'¡Listo, '+yo.n+'!',su:nomb(jefe())+' está preparando la partida.',ed,b:[]};
 return{t:'es',...B,ti:tu?'Le toca a '+tu:f.m?'Miren la tele':(f.q||'').split('\n')[0]||'Miren la tele',su:'Maneja '+nomb(jefe())+'.',b:[]}};
const envia=ya=>{sucio=0;if(!cels||!ws||ws.readyState!==1)return;const v=els,f=foto();if(!f)return;const j=JSON.stringify(f);if(j!==ult){antes=v;num++;ult=j}
 const J=juego(),P=J?J.pl():[];for(const i of L){const m=para(i,f,J,P),{n,...x}=m,c=JSON.stringify(x);if(!ya&&dado[i]&&dado[i].c===c)continue;dado[i]={c,n};ws.send(JSON.stringify(m))}
 const k=act().map(i=>i+G()[i].p).join()+jefe();if(k!==visto1){visto1=k;if(J&&J.aviso)J.aviso()}};
const marca=()=>{if(sucio||!cels)return;sucio=1;setTimeout(envia,90)};
const ob=new MutationObserver(marca);let visto=null;const mira=()=>{const d=doc();if(d===visto||!d.body)return;visto=d;ob.disconnect();ob.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});if(d!==document)ob.observe(d.body,{subtree:true,childList:true,attributes:true,characterData:true});marca()};
const teclas=/^(Arrow(Up|Down|Left|Right)|Enter|Escape)$/;
const obedece=o=>{const d=doc(),V=d.defaultView,J=juego(),P=J?J.pl():[],i=o.de,g=G()[i],q=J&&J.preg?J.preg():null;if(!g)return;MEDIR.toca();const an=!varios()||jefe()===i,yo=suyo(i,P);
 const T=q&&!q.r?P[q.t]:null,leToca=!!T&&dueno(T,P)===i,tu=J&&J.turno&&yo&&J.turno()===yo.n;
 if(o.t==='soy'){if(o.s){g.p=g.n='';g.s=1}else if(o.x){g.p=g.n='';g.s=0}else{let p=P.find(x=>x.id===o.p&&!dueno(x,P));if(!p&&typeof o.n==='string'&&J){const id=J.suma(o.n);p=id&&(J.pl().find(x=>x.id===id)||{id,n:id.slice(2)})}if(p){g.p=p.id;g.n=p.n;g.s=0}else ws.send(JSON.stringify({a:[i],t:'av',x:J&&J.suelto()?'No hay lugar para otro jugador.':'Hay una partida en juego. Elegí un nombre de la lista o entrá cuando termine.'}))}visto1='';pon(M)}
 else if(o.t==='resp'){if(!q||q.pk!==null||o.k!==q.k)return envia();const x=q.r?pend(i,P,q).find(y=>y.k===o.j):!varios()||leToca||an?{k:q.t}:null;if(x&&q.ops.some(y=>y.o===o.o&&!y.h))J.responde(x.k,o.o)}
 else if(o.t==='todo'){if(an&&q)g.f=q.k}
 else if(o.t==='sigue'){const e=d.querySelector('#app [data-a=next]');if(e&&q&&q.pk!==null&&(an||leToca))e.click()}
 else if(o.t==='cambia'){if(yo&&J.cambia){if(o.q==='n'){J.llama(yo.id,o.v);g.n=(J.pl().find(x=>x.id===yo.id)||yo).n}else J.cambia(yo.id,o.q)}pon(M)}
 else if(o.t==='pide'){if(!an){M.pi=i;clearTimeout(pend.t);pend.t=setTimeout(()=>{M.pi='';marca()},30000)}}
 else if(o.t==='pasa'){if(an){if(act().includes(o.a))M.an=o.a;M.pi='';pon(M)}}
 else if(an||leToca||tu){if(caja)cierra();
  if(o.t==='toca'||o.t==='texto'){const e=(o.n===num?els:o.n===num-1?antes:[])[o.i];if(!e||!e.isConnected||e.disabled||!raiz(d).contains(e))return envia(1);
   if(leToca&&!an&&!/^(read|half|swap)$/.test(e.dataset.a||''))return;
   if(o.t==='toca'){e.focus({preventScroll:false});e.click()}else if(typeof o.v==='string'&&'value'in e){e.value=o.v.slice(0,e.maxLength>0?e.maxLength:200);e.dispatchEvent(new V.Event('input',{bubbles:true}))}}
  else if(o.t==='tecla'&&teclas.test(o.k)&&(an||tu)){let a=d.activeElement;if(!a||a===d.body||a.tagName==='IFRAME')a=d.body;const ev=new V.KeyboardEvent('keydown',{key:o.k,bubbles:true,cancelable:true});if(a.dispatchEvent(ev)&&o.k==='Enter'&&a.click&&a!==d.body)a.click()}}
 mira();marca()};
const une=()=>{if(ws||!M)return;let s;try{s=new WebSocket(PANEL.replace(/^http/,'ws')+'/sala?r=tv&c='+M.c+'&k='+M.k)}catch(e){return}ws=s;
 s.onopen=()=>{esp=1000;estado()};s.onmessage=e=>{if(e.data==='q')return;let o;try{o=JSON.parse(e.data)}catch(x){return}
  if(o.t==='cels'){if(!Array.isArray(o.l))return;cels=o.n;llega(o.l,o.nuevo);muestra();if(cels){viva=1;mira();envia()}setTimeout(marca,9200);if(o.nuevo&&caja){estado();clearTimeout(caja.t);caja.t=setTimeout(cierra,cels>1?5000:7000)}}else obedece(o)};
 s.onclose=e=>{if(ws!==s)return;ws=null;cels=0;L=[];muestra();if(e.code===4409){M={c:azar(6),k:azar(16)};pon(M);if(caja)pinta()}if(caja||viva||e.code===4409){estado();setTimeout(une,esp);esp=Math.min(esp*1.7,15000)}}};
const estado=()=>{const p=caja&&caja.querySelector(".mdoe");if(p)p.textContent=cels?(cels===1?'¡Conectado! Se pueden sumar más celulares.':'Hay '+cels+' celulares conectados.'):ws&&ws.readyState===1?'Esperando un celular…':'Conectando… Hace falta internet.'};
const pinta=()=>{caja.innerHTML=`<div>${codigoQR(DIR+'#'+M.c)}<div><h2>Jugar con el celular</h2><ol><li>Abrí la cámara del celular.</li><li>Apuntá al código y tocá el enlace.</li></ol><p>Con un celular se maneja todo. Si suman más, cada uno responde desde el suyo.</p><p>También podés entrar a ${DIR.replace(/^https?:\/\//,'').replace(/\/$/,'').replace(/\//g,'/<wbr>')} y escribir:</p><p class="mdok">${M.c}</p><p class="mdoe" role="status"></p><button type="button">Cerrar</button></div></div>`;caja.querySelector('button').onclick=()=>cierra();estado();caja.querySelector('button').focus()};
const cierra=()=>{if(!caja)return;clearTimeout(caja.t);removeEventListener('keydown',tecla,true);caja.remove();caja=null;if(foco&&foco.isConnected)foco.focus({preventScroll:true});if(!cels&&!viva&&ws){const s=ws;ws=null;s.close()}};
const tecla=e=>{e.stopImmediatePropagation();if(/^(Escape|GoBack|BrowserBack)$/.test(e.key)){e.preventDefault();cierra()}else if(/^Arrow|Tab/.test(e.key)){e.preventDefault();caja.querySelector('button').focus()}};
setInterval(()=>{if(ws&&ws.readyState===1)ws.send('p');if(cels){mira();marca()}},20000);setInterval(()=>{if(cels){mira();marca()}},1000);
/* al pasar de un juego al otro, la tele sigue en la misma sala */
if(M&&M.on)setTimeout(()=>{viva=1;une()},300);addEventListener('pagehide',()=>{if(M){M.on=cels?1:0;pon(M)}});addEventListener('pageshow',e=>{if(e.persisted&&viva)une()});
return{n:()=>cels&&M?act().length:0,tiene:(id,n)=>!!M&&cels>0&&act().length>1&&act().some(i=>{const g=G()[i];return g.p&&(g.p===id||g.n===n)}),abrir(){if(caja)return;if(!M){M={c:azar(6),k:azar(16)};pon(M)}foco=document.activeElement;caja=document.createElement('div');caja.className='mdo';caja.setAttribute('role','dialog');caja.setAttribute('aria-modal','true');caja.setAttribute('aria-label','Jugar con el celular');document.body.append(caja);une();pinta();addEventListener('keydown',tecla,true)}}})();
