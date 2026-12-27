/* Instalación y uso sin internet. La portada manda a cada juego con #instalar y acá se muestra cómo hacerlo en ese aparato. */
(()=>{
if(window.top!==window||!/^http/.test(location.protocol))return;
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
/* en la app de Android ya ocupa toda la pantalla */
if(window.RumboApp){const s=document.createElement('style');s.textContent='[data-a=full]{display:none!important}';document.head.append(s);return}
let ev=null,caja=null;const puesta=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const nombre=document.title,ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1;
const cerrar=()=>{if(caja){caja.remove();caja=null}removeEventListener('keydown',tecla,true);const f=document.querySelector('[data-f]');if(f)f.focus()};
const tecla=e=>{if(!caja)return;e.stopImmediatePropagation();const b=[...caja.querySelectorAll('button')];if(e.key==='Escape'){e.preventDefault();cerrar()}else if(/^Arrow/.test(e.key)){e.preventDefault();b[(b.indexOf(document.activeElement)+1)%b.length].focus()}};
const ver=()=>{if(caja)caja.remove();
 const pasos=ios?['Tocá el botón Compartir de Safari.','Elegí “Agregar a inicio”.','Tocá “Agregar”.']:/Android/.test(ua)?['Tocá los tres puntos de Chrome, arriba a la derecha.','Elegí “Instalar app” o “Agregar a la pantalla principal”.']:['En Chrome o Edge, tocá el ícono de instalar en la barra de direcciones.','Si no aparece, buscá “Instalar” en el menú del navegador.'];
 caja=document.createElement('div');caja.setAttribute('role','dialog');caja.setAttribute('aria-modal','true');caja.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(8,28,42,.86);display:grid;place-items:center;padding:16px;font:500 18px/1.4 system-ui,sans-serif';
 const bt='min-height:48px;padding:8px 20px;border:0;border-radius:10px;font:700 18px system-ui,sans-serif;cursor:pointer;';
 caja.innerHTML=`<div style="background:#fff;color:#15323b;border-radius:16px;padding:22px 24px;max-width:460px;display:grid;gap:14px"><h2 style="margin:0;font:800 26px/1.15 system-ui,sans-serif">Instalar ${nombre}</h2>${ev?'<p style="margin:0">Queda con su ícono, como cualquier app, y abre también sin internet.</p>':`<ol style="margin:0;padding-left:22px">${pasos.map(p=>`<li>${p}</li>`).join('')}</ol>`}<div style="display:flex;gap:10px;flex-wrap:wrap">${ev?`<button data-i="si" style="${bt}background:#c23f1f;color:#fff">Instalar</button>`:''}<button data-i="no" style="${bt}background:#15323b;color:#fff">${ev?'Ahora no':'Entendido, a jugar'}</button></div></div>`;
 caja.onclick=async e=>{e.stopPropagation();const k=e.target.dataset.i;if(k==='si'&&ev){const x=ev;ev=null;x.prompt();try{await x.userChoice}catch(_){}cerrar()}else if(k==='no')cerrar()};
 document.body.append(caja);addEventListener('keydown',tecla,true);caja.querySelector('button').focus()};
const quiere=location.hash==='#instalar';
addEventListener('beforeinstallprompt',e=>{if(!quiere)return;e.preventDefault();ev=e;if(caja)ver()});
if(quiere){try{history.replaceState(null,'',location.pathname)}catch(e){}if(!puesta)setTimeout(ver,500)}
})();
