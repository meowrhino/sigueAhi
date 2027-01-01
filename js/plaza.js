import { mil, puntos, difer, cara, margen, hasta, llano, formas, unidad } from './texto.mjs';
const $ = s => document.querySelector(s), D = JSON.parse($('#datos').textContent), S = D.series, N = S.length - 1;

// ---------- los «aquí» ----------
const campo = $('.campo'), R = $('#cuando'); let t0 = 0, U, n0, A = [], t = 0, W, H;
function monta() {
  const movil = innerWidth < 700; W = innerWidth; H = innerHeight;
  U = unidad(Math.max(...S), movil ? 190 : 420); n0 = Math.round(S[0] / U); const max = Math.round(Math.max(...S) / U);
  // la leyenda va antes de medir: en el móvil ocupa dos líneas
  const fin = Math.round(S[N] / U), quiza = /up|down/.test(cara(S[0], S[N])) ? '' : 'quizá ';
  $('.leyenda span').textContent = `cada «aquí» son ${puntos(U * 1000)} personas` + (fin > n0 ? `; en amarillo, las que ${quiza}hay de más` : fin < n0 ? `; cada raya, las que ${quiza}hay de menos` : '');
  campo.replaceChildren(...Array.from({ length: max }, () => { const i = document.createElement('i'); i.textContent = 'aquí'; return i; })); A = [...campo.children];
  // la letra más grande con la que caben todos
  const w = campo.clientWidth, h = campo.clientHeight; let f = 120, c; do { f -= .5; c = Math.floor(w / (f * 2.3)); } while (f > 8 && (c < 1 || Math.ceil(max / c) * f * 1.3 > h));
  campo.style.fontSize = f + 'px'; campo.style.gridTemplateColumns = `repeat(${c}, 1fr)`;
  A.forEach((i, k) => i.style.animationDelay = `${-((k % c) / c * 5 + Math.floor(k / c) * f * 1.3 / h * 4).toFixed(2)}s`); // una ola en diagonal
  pinta();
}
function pinta() { campo.classList.toggle('duda', !/up|down/.test(cara(S[0], S[t0 === null ? Math.round(t) : N]))); const k = Math.min(N, Math.floor(t)), v = S[k] + ((S[k + 1] ?? S[k]) - S[k]) * (t - k), n = Math.round(v / U); A.forEach((i, k) => i.className = k < n ? (k < n0 ? '' : 'mas') : k < n0 ? 'no' : 'aun'); }
campo.onpointerover = e => { const i = e.target; if (i.tagName !== 'I' || i.className === 'no' || i.className === 'aun') return; i.textContent = 'hola'; clearTimeout(i.h); i.h = setTimeout(() => i.textContent = 'aquí', 1600); };

// ---------- el tiempo ----------
function fecha() { const i = Math.round(t); $('#fecha').textContent = `España, el año hasta ${hasta(D.ends[i])}`; R.setAttribute('aria-valuetext', `${hasta(D.ends[i])}: ${mil(S[i])} personas`); pinta(); }
function dice() { const i = Math.round(t), a = S[0], b = S[i], m = $('#margen'); $('#num').textContent = `${mil(b)} personas`; $('#dif').textContent = i ? difer(a, b) : 'el último año sin ChatGPT'; $('#dif').className = i && cara(a, b) === 'up' ? 'mas' : ''; if (m) { m.style.visibility = i ? '' : 'hidden'; m.textContent = `margen de error de la diferencia: ±${mil(margen(a, b))}`; } fecha(); }
// al entrar, la frase ya dice el resultado; solo se mueven los «aquí» y la fecha
function avanza(ms) { if (t0 === null) return; t0 ||= ms; t = Math.min(N, Math.max(0, (ms - t0 - 700) / 150)); R.value = t; fecha(); if (t < N) requestAnimationFrame(avanza); else t0 = null; }
R.oninput = () => { t0 = null; t = +R.value; dice(); };
addEventListener('resize', () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) monta(); }); // en el móvil, la barra del navegador también avisa

// ---------- el buscador ----------
const q = $('#q'), L = $('#hay'); let nombres = null, sel = -1, duda = false, espera = false;
const carga = async () => { if (nombres) return; nombres = []; const r = await fetch(D.base + 'nombres.json?v=' + D.v), { jobs, names } = await r.json(); for (const [code, slug, title, words] of jobs) { const k = new Set(); for (const w of words) for (const f of formas(w)) { k.add(f); nombres.push([f, llano(f), slug, title, 0, w]); } for (const f of names[code] || []) if (!k.has(f)) nombres.push([f, llano(f), slug, title, 1]); } if (q.value) busca(); if (espera) $('#soy').requestSubmit(); };
const nota = (f, s, x) => { const i = f === s ? 0 : f.startsWith(s + ' ') ? 1 : f.startsWith(s) ? 1.5 : f.includes(' ' + s) ? 3 : 9; return i + x * 1.2 + f.length / 60; };
function encuentra(s) { s = llano(s).replace(/^(soy|trabajo de|trabajo como|un|una|el|la) /, ''); if (s.length < 2) return []; const o = []; duda = false; for (const w of nombres) { const k = nota(w[1], s, w[4]); if (k < 9) o.push([k, w]); } if (!o.length && s.length > 4) { duda = true; for (const w of nombres) if (!w[4]) { const k = errata(s, w[1]); if (k <= (s.length > 7 ? 2 : 1)) o.push([k, w]); } } // mal escrito: se propone, no se elige solo
  const ya = new Map(), sale = []; // las dos formas de un oficio van juntas, «diseñador/a», salvo que se haya escrito una entera
  for (const [k, w] of o.sort((a, b) => a[0] - b[0])) { const id = w[1] + w[2], par = w[5] + w[2], otra = w[5] && ya.get(par); if (otra) { if (k - otra[0] < .5) otra[1][0] = w[5]; } else if (!ya.has(id)) { const x = [...w], e = [k, x]; sale.push(x); if (w[5]) ya.set(par, e); } ya.set(id, [k, w]); if (sale.length > 7) break; }
  return sale.slice(0, 7); }
const errata = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const f = [i]; for (let k = 1; k <= b.length; k++) f[k] = Math.min(p[k] + 1, f[k - 1] + 1, p[k - 1] + (a[i - 1] !== b[k - 1])); p = f; } return p[b.length]; };
function busca() {
  sel = -1; const s = q.value.trim(), otro = D.otros[llano(s)], R = nombres && !otro ? encuentra(s) : [];
  L.replaceChildren(...R.map(([f, , slug, title], i) => { const a = document.createElement('a'), m = document.createElement('small'); a.href = `${D.base}${slug}/#${encodeURIComponent(f)}`; a.role = 'option'; a.tabIndex = -1; a.id = 'o' + i; m.textContent = ' ' + title; a.append(f, m); return a; }));
  if (duda && R.length) { const p = document.createElement('p'); p.textContent = '¿querías decir…?'; L.prepend(p); }
  if (otro || !R.length && s.length > 2 && nombres?.length) { const p = document.createElement('p'); p.textContent = otro || 'No lo encuentro. Prueba con una palabra más sencilla.'; L.append(p); }
  q.setAttribute('aria-expanded', !!R.length);
}
q.onfocus = () => { carga(); q.select(); }; q.oninput = () => { carga(); busca(); };
q.onkeydown = e => { const A = [...L.querySelectorAll('a')]; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!A.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + A.length) % A.length; A.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); q.setAttribute('aria-activedescendant', 'o' + sel); } if (e.key === 'Escape') { L.replaceChildren(); q.blur(); } };
$('#soy').onsubmit = e => { e.preventDefault(); espera = !nombres?.length; if (espera) return; const A = L.querySelectorAll('a'), a = A[sel < 0 && !duda ? 0 : sel]; if (a) a.click(); };
$('#soy').addEventListener('focusout', e => { if (e.relatedTarget && !$('#soy').contains(e.relatedTarget)) L.replaceChildren(); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#soy')) L.replaceChildren(); });
const nombre = () => { const h = decodeURIComponent(location.hash.slice(1)); if (D.slug && h && !document.getElementById(h)) q.value = h; else if (D.slug) q.value = ''; };
addEventListener('hashchange', () => { nombre(); L.replaceChildren(); q.blur(); });

nombre(); R.value = 0; monta(); fecha(); requestAnimationFrame(avanza); 
