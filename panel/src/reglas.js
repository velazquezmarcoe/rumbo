// Reglas del semáforo del panel. Todos los límites están acá: para ajustarlos alcanza con cambiar estos números.
export const REGLAS = {
  minimo: 10,        // con menos aparatos (o sesiones, en «Anda bien») se muestra «Faltan datos»
  solo: 10,          // segundos: una sesión más corta «solo abrió»
  desde: '2026-12-29', // fecha propuesta para empezar a contar
  avisos: 3,         // cuántas cosas para mejorar se muestran como máximo
  // porcentajes redondeados: desde bien = «Bien»; desde atencion = «Atención»; menos = «Mal»
  empiezan: {bien: 60, atencion: 40},
  terminan: {bien: 60, atencion: 40},
  vuelven: {bien: 25, atencion: 10}
};
export const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
// 'ok', 'at', 'mal' o 'no' (faltan datos)
export const estado = (k, a, b) => b < REGLAS.minimo ? 'no' : pct(a, b) >= REGLAS[k].bien ? 'ok' : pct(a, b) >= REGLAS[k].atencion ? 'at' : 'mal';

const cu = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const nota = (k, a, b, x, y) => b < REGLAS.minimo
  ? (b ? `${a} de ${cu(b, 'aparato', 'aparatos')}. ` : 'Todavía ninguno. ') + `Se evalúa desde ${REGLAS.minimo}.`
  : `${a} de ${b} aparatos, ${pct(a, b)} %.` + (y >= REGLAS.minimo ? ` Antes, ${pct(x, y)} %.` : '');

/* de una app: h y a son los pasos de los últimos 7 días y de los 7 anteriores, acumulados; vh y va, [volvieron, entraron] */
export function luces(app, h, a, vh, va) {
  const T = app.textos;
  return [
    {k: 'anda', q: 'Anda bien', e: 'no', p: 'Se empieza a medir con la próxima actualización de la app.'},
    {k: 'empiezan', q: T.empiezan, e: estado('empiezan', h[2], h[0]), p: nota('empiezan', h[2], h[0], a[2], a[0]), falta: h[0] - h[2]},
    {k: 'terminan', q: 'Terminan', e: estado('terminan', h[3], h[2]), p: nota('terminan', h[3], h[2], a[3], a[2]), falta: h[2] - h[3]},
    {k: 'vuelven', q: 'Vuelven', e: estado('vuelven', vh[0], vh[1]), p: nota('vuelven', vh[0], vh[1], va[0], va[1]), falta: vh[1] - vh[0]}
  ];
}

/* hasta tres avisos: primero lo que está en «Mal», después lo que afecta a más aparatos. Sin datos no hay aviso. */
export function avisos(L, apps) {
  const o = [];
  for (const {k, luces, h, vh} of L) for (const l of luces) {
    if (l.e !== 'mal' && l.e !== 'at') continue;
    const T = apps[k].textos;
    o.push({app: k, e: l.e, n: l.falta, luz: l.k,
      t: {empiezan: T.noEmpiezan, terminan: T.noTerminan, vuelven: 'No vuelven otro día'}[l.k],
      p: {empiezan: `${l.falta} de ${h[0]} aparatos ${T.pEmpiezan}`, terminan: `${l.falta} de ${h[2]} aparatos ${T.pTerminan}`, vuelven: `${l.falta} de ${vh[1]} aparatos entraron un solo día en su primera semana.`}[l.k],
      ir: l.k === 'vuelven' ? 'vue-' + k : 'rec-' + k, ver: l.k === 'vuelven' ? 'Ver si vuelven' : 'Ver hasta dónde llegan'});
  }
  return o.sort((x, y) => (y.e === 'mal') - (x.e === 'mal') || y.n - x.n).slice(0, REGLAS.avisos);
}
