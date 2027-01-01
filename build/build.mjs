// data/ → dist/. Una página por grupo de oficios, con sus cuentas ya escritas: se lee sin JS. Para con un mensaje si algo no cuadra.
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { mil, puntos, pct, cara, cuantas, difer, hasta, formas, llano, margen, unidad } from '../js/texto.mjs';
const FONDO = '#ffffff', TINTA = '#0b2a4a', AGUA = '#1767a6', MAS = '#ffe14a';
const json = async f => { try { return JSON.parse(await readFile(f, 'utf8')); } catch (e) { throw new Error(`${f}: ${e.message}`); } };
const [site, jobs, epa, names] = await Promise.all(['data/site.json', 'data/jobs.json', 'data/epa.json', 'data/names.json'].map(json));
const pages = !!process.env.GITHUB_ACTIONS && !site.url, base = process.env.BASE || (pages ? '/sigueAhi/' : '/'), host = site.url || 'https://meowrhino.github.io';

// ---------- comprobar ----------
const vistos = new Set();
for (const j of jobs) {
  for (const k of ['code', 'slug', 'title', 'official', 'series']) if (!j[k]) throw new Error(`data/jobs.json: al grupo «${j.code || j.slug}» le falta «${k}»`);
  if (!/^[a-z0-9-]+$/.test(j.slug)) throw new Error(`data/jobs.json: el slug «${j.slug}» solo puede llevar letras sin acento, números y guiones`);
  if (vistos.has(j.slug)) throw new Error(`data/jobs.json: el slug «${j.slug}» está repetido`); vistos.add(j.slug);
  const s = epa.jobs[j.code]; if (!s || s.length !== epa.ends.length) throw new Error(`data/epa.json: faltan datos del grupo ${j.code}. Lanza «npm run ine»`);
}
const palabra = new Map(); for (const j of jobs) for (const w of j.words) for (const f of formas(w)) { const k = llano(f); palabra.set(k, [...palabra.get(k) || [], j.code]); }
const nombres = Object.fromEntries(Object.entries(names).map(([c, l]) => [c, l.filter(x => !palabra.has(llano(x)))])); // lo escrito a mano manda sobre ESCO

// ---------- plantilla ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cubo = createHash('sha1'); for (const f of ['css/estilo.css', 'js/plaza.js', 'js/texto.mjs', 'data/jobs.json', 'data/names.json']) cubo.update(await readFile(f));
const v = cubo.digest('hex').slice(0, 8), T = epa.total, n = T.length - 1;
const OTROS = { 'estudiante': 'Suerte con los estudios. Busca el oficio al que quieres llegar.', 'en paro, parado/a, desempleado/a': 'Ojalá por poco tiempo. Busca el oficio que quieras encontrar.', 'jubilado/a, pensionista': 'Entonces, a pasear. Puedes buscar el oficio que tuviste.', 'ama de casa, amo de casa': 'Es trabajo, pero esta encuesta no lo cuenta como empleo.', 'influencer, youtuber, streamer, tiktoker, creador/a de contenido': 'La encuesta aún no tiene un sitio para ese oficio.', 'autónomo/a, freelance, becario/a, funcionario/a, empleado/a, trabajador/a, jefe/a': 'Busca lo que haces, no cómo te contratan: «diseñadora», «camarero».', 'opositor/a': 'Suerte con la plaza. Busca el oficio que quieres.', 'monje/monja': 'Con los curas: busca «cura».' };
const otros = Object.fromEntries(Object.entries(OTROS).flatMap(([k, x]) => k.split(', ').flatMap(formas).map(f => [llano(f), x])));
const aquis = (a, b) => { const U = unidad(Math.max(a, b), 420), x = Math.round(a / U), y = Math.round(b / U); return Array.from({ length: Math.max(x, y) }, (_, i) => i >= y ? '<i class="no">aquí</i>' : i >= x ? '<i class="mas">aquí</i>' : '<i>aquí</i>').join(' '); };
function pagina({ slug, title, desc, code, series, lugar, main, varios }) {
  const a = series[0], b = series[n], url = `${host}${site.url ? '/' : base}${slug ? slug + '/' : ''}`, og = `${host}${site.url ? '/' : base}og/${slug || 'inicio'}.png?v=${v}`;
  const datos = JSON.stringify({ base, v, slug: slug || '', code, series, ends: epa.ends, otros }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${site.url ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="es_ES"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${FONDO}">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml">
<style>@view-transition{navigation:auto}</style>
<link rel="stylesheet" href="${base}css/estilo.css?v=${v}">
<noscript><style>.plaza{height:auto}</style></noscript>
<script type="module" src="${base}js/plaza.js?v=${v}"></script>
</head>
<body>
<div class="plaza">
<div class="dice">
<h1>${slug ? `<a href="${base}">¿sigue ahí mi trabajo?</a>` : '¿sigue ahí mi trabajo?'}</h1>
<form class="soy" id="soy" role="search"><label for="q">soy</label><input id="q" type="search" role="combobox" aria-expanded="false" aria-controls="hay" aria-autocomplete="list" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" placeholder="${slug ? 'otro oficio' : 'escribe tu oficio'}"><div class="hay" id="hay" role="listbox" aria-label="oficios"></div></form>
<p class="cuenta"><b id="num">${mil(b)} personas</b> ${esc(lugar)}${varios ? '<br><small>el INE lo junta con otros oficios</small>' : ''}<br><span id="dif"${cara(a, b) === 'up' ? ' class="mas"' : ''}>${difer(a, b)}</span>${slug ? `<br><small id="margen">margen de error de la diferencia: ±${mil(margen(a, b))}</small>` : ''}</p>
</div>
<div class="campo${/up|down/.test(cara(a, b)) ? '' : ' duda'}" aria-hidden="true">${aquis(a, b)}</div>
<div class="tiempo"><div class="regla"><p id="fecha">España, el año hasta ${hasta(epa.ends[n])}</p><input id="cuando" type="range" aria-label="año" min="0" max="${n}" step="1" value="${n}"><span>antes de ChatGPT</span><span>ahora</span></div>
<p class="leyenda"><span>cada «aquí» son ${puntos(unidad(Math.max(a, b), 420) * 1000)} personas</span><br><a href="#lee">qué quiere decir esto</a></p></div>
</div>
<main id="lee">
${main}
</main>
<footer>web: <a href="https://meowrhino.studio" target="_blank" rel="noopener">meowrhino.studio</a></footer>
<script type="application/json" id="datos">${datos}</script>
</body>
</html>
`;
}

// ---------- textos ----------
const ult = hasta(epa.ends[n]), pri = hasta(epa.ends[0]), por = (a, b) => `${pct(a, b) > 0 ? '+' : pct(a, b) < 0 ? '−' : ''}${Math.abs(pct(a, b))} %`;
const filas = jobs.map(j => ({ ...j, a: epa.jobs[j.code][0], b: epa.jobs[j.code][n] })).map(j => ({ ...j, c: cara(j.a, j.b) }));
const cu = k => filas.filter(j => j.c === k).length, total = pct(T[0], T[n]);
const dif = j => Math.round(j.b) - Math.round(j.a);
const signo = j => j.c === 'same' ? 'no se nota' : (j.c === 'quiza' ? 'quizá ' : '') + cuantas(j.a, j.b), baja = filas.filter(j => j.b < j.a && (j.c === 'down' || j.c === 'quiza')).sort((x, y) => (x.b - x.a) - (y.b - y.a));
const justo = j => Math.abs(j.b - j.a) < 1.1 * margen(j.a, j.b) ? ' La diferencia pasa el margen de error por muy poco.' : '';
function oficio(j) {
  const igual = j.a * T[n] / T[0], atras = igual - j.b > margen(igual, j.b) ? ', así que este grupo se ha quedado atrás' : ''; // solo si se nota
  const abre = `En el último año antes de ChatGPT, de octubre de 2021 a ${pri}, en España trabajaban <b>${mil(j.a)} personas</b> en ${esc(j.title)}. En el último año, hasta ${ult}, <b>${mil(j.b)}</b>.`;
  const p = { up: `<p>${abre} Son ${mil(Math.round(j.b) - Math.round(j.a))} más, un ${pct(j.a, j.b)} %.${justo(j)} El empleo de toda España ha crecido en ese tiempo un ${total} %.</p>`,
    same: `<p>${abre} No se nota diferencia, pero la encuesta no afina tanto: un cambio de menos de ${mil(margen(j.a, j.b))} no lo vería con seguridad.</p><p>El empleo de toda España ha crecido en ese tiempo un ${total} %${atras}.</p>`,
    quiza: `<p>${abre} Parece que son ${cuantas(j.a, j.b)}, un ${Math.abs(pct(j.a, j.b))} %, pero en un grupo de este tamaño esa diferencia cabe en el margen de error de la encuesta. Puede ser verdad y puede ser casualidad.</p>${j.b < j.a ? `<p>Si baja, el INE no dice por qué: cuenta personas, no motivos. En ese tiempo, el empleo de toda España ha crecido un ${total} %.</p>` : ''}`,
    down: `<p>${abre} Son ${mil(Math.round(j.a) - Math.round(j.b))} menos, un ${Math.abs(pct(j.a, j.b))} %. Probablemente aquí hay menos gente, y no te vamos a decir lo contrario.${justo(j)}</p><p>El INE cuenta personas, no motivos: puede ser la IA, pueden ser jubilaciones sin relevo, tiendas que cierran o gente que ha cambiado de oficio.</p>` }[j.c];
  const cerca = filas.filter(x => x.code[0] === j.code[0] && x.code !== j.code && x.c === 'up').sort((x, y) => (y.b - y.a) - (x.b - x.a)).slice(0, 3);
  return `<section>
<h2>${esc(j.title)}</h2>
${p}
${j.text ? `<p>${esc(j.text)}</p>` : ''}
</section>
<section>
<h2>quién está en este grupo</h2>
<p>El INE no cuenta cada oficio por separado: los junta. ${j.includes.length > 1 ? `En este grupo, que llama «${esc(j.official)}», están:</p>
<p>${esc(j.includes.map(x => x[0].toLowerCase() + x.slice(1)).join('; '))}.</p>` : `A este lo llama «${esc(j.official)}».</p>`}
<p>Si el tuyo va mal y el de al lado va bien, aquí no se ve.</p>
<p>Las cifras salen de la <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=65134">tabla 65134</a> del INE, grupo ${j.code}. El margen de error lo calculamos nosotros.</p>
</section>
${cerca.length && j.c !== 'up' ? `<section>
<h2>oficios vecinos con más gente que antes</h2>
<ul>${cerca.map(x => `<li><a href="${base}${x.slug}/">${esc(x.title)}</a>: ${signo(x)}</li>`).join('')}</ul>
</section>` : ''}
<section>
<p><a href="${base}#preocupa">lo que sí preocupa</a><br><a href="${base}#fuentes">de dónde sale</a><br><a href="${base}#todos">todos los oficios</a></p>
</section>`;
}
const caen = filas.filter(j => j.c === 'down').sort((x, y) => x.b / x.a - y.b / y.a), f = c => filas.find(j => j.code === c);
const inicio = `<section class="ancha">
<h2>por qué esta página</h2>
<p>Hay una <a href="https://willaitakemyjob.tech/">web</a> que dice que a los programadores ya les ha desaparecido el 75 % del trabajo. <a href="https://www.anthropic.com/research/labor-market-impacts">El dato existe</a>, pero mide otra cosa: cuántas tareas del oficio, en una lista de Estados Unidos, se hacen ya con una IA, Claude. Lo que la IA hace sola cuenta entero; lo que hace ayudando a alguien, la mitad. No cuenta cuánta gente falta.</p>
<p>Aquí la pregunta es más sencilla. ¿Cuánta gente trabajaba en lo tuyo el año antes de ChatGPT, y cuánta trabaja ahora? En ${f('38').title} eran ${mil(f('38').a)} personas. Ahora son ${mil(f('38').b)}.</p>
</section>
<section>
<h2>lo que da calma</h2>
<ul>
<li>De los ${jobs.length} grupos de oficios que cuenta el INE, ${cu('up')} tienen más gente que antes de ChatGPT y ${cu('down')} tienen menos. En los otros ${jobs.length - cu('up') - cu('down')} no se puede asegurar: la diferencia cabe en el margen de error.</li>
<li>De 20 a 29 años, en oficios técnicos y profesionales, trabajaban ${mil(epa.young[0])} personas. Ahora, ${mil(epa.young[n])}: un ${pct(epa.young[0], epa.young[n])} % más, y en el conjunto de los oficios, a esa edad, un ${pct(epa.youngAll[0], epa.youngAll[n])} %. Ahí van juntas la medicina, la enseñanza y la informática, así que no dice cómo le va a cada una.</li>
<li>Desde 2022, los oficios españoles más expuestos a la IA han crecido más que el empleo total. Quien lo ha calculado avisa de que eso no prueba qué hace la IA. <a href="https://www.bbvaresearch.com/wp-content/uploads/2026/09/Nota_OTMT19.pdf">BBVA Research y Fedea, 2026</a></li>
<li>En Dinamarca han cruzado las nóminas con quién usa estos programas. En diciembre de 2024, dos años después de ChatGPT, descartaban que hubiera cambiado los sueldos o las horas más de un 2 %. También allí hay menos gente joven en varios de esos oficios, pero no por culpa de las empresas que usan la IA. <a href="https://www.andershumlum.com/s/chatbots_260313.pdf">Humlum y Vestergaard, 2026</a></li>
</ul>
</section>
<section id="preocupa">
<h2>lo que sí preocupa</h2>
<ul>
<li>En 2025, en los diez oficios más expuestos a la IA se contrató a un 5,5 % menos de gente. En toda España, a un 1,2 % más. El SEPE calcula que esos diez seguirán bajando, un 14 % entre 2026 y 2028. Dice que es orientativo, y que no todo se debe a la IA. <a href="https://www.sepe.es/noticia/SEPE/2026/Diciembre/cambio-inteligencia-artificial-ocupaciones-espana">SEPE, 2026</a></li>
<li>Quien empieza lo tiene peor. Las ofertas para programadores con poca experiencia bajaron un 33 % en un año. <a href="https://www.digitales.es/wp-content/uploads/2026/05/Emergentes26_DEF-1.pdf">DigitalES, 2026</a></li>
<li>En Estados Unidos, en los oficios más expuestos, hay un 19 % menos de gente de 22 a 25 años de la que habría si hubieran ido como los menos expuestos. Con más experiencia, no se ve esa diferencia. Tampoco esto prueba que sea por la IA. <a href="https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf">Stanford, 2026</a></li>
<li>En España, los oficios más expuestos acumularon algo más de paro en los dos años siguientes a ChatGPT: un 1,2 % más por cada diez puntos de exposición. Después no está claro. Este estudio, sin revisar todavía, no ve que se contrate menos. <a href="https://ieb.ub.edu/wp-content/uploads/2026/09/Doc2026-17_Act_ok.pdf">Institut d'Economia de Barcelona, 2026</a></li>
<li>Hay oficios que pierden gente, y no siempre se sabe por qué. Probablemente, ${caen.map(j => `<a href="${base}${j.slug}/">${esc(j.title)}</a>`).join(' y ')}. Quizá, ${baja.filter(j => j.c === 'quiza').map(j => `<a href="${base}${j.slug}/">${esc(j.title)}</a>`).join('; ')}.</li>
</ul>
</section>
<section>
<h2>lo que este número no dice</h2>
<ul>
<li>Cuánto se cobra, ni en qué condiciones. Puede haber la misma gente con menos encargos.</li>
<li>Qué pasa con tu oficio exacto. El INE los junta en grupos, y dentro de uno puede haber de todo.</li>
<li>Por qué. España ha crecido un ${total} % en empleo por muchas razones, y que un oficio crezca no quiere decir que la IA le ayude.</li>
<li>Qué va a pasar. Eso no lo sabe nadie, tampoco quien te asusta.</li>
</ul>
</section>
<section id="fuentes">
<h2>de dónde sale</h2>
<p>De la <a href="https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&amp;cid=1254736176918&amp;menu=resultados&amp;idp=1254735976595">Encuesta de Población Activa</a> del INE, que cada trimestre pregunta en miles de casas quién trabaja y en qué. Tablas <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=65134">65134</a> y <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=65135">65135</a>.</p>
<p>Cada número es la media de cuatro trimestres seguidos, para que el verano no engañe. El primero acaba en ${pri}, dos meses antes de que saliera ChatGPT. El último, en ${ult}.</p>
<p>Como es una encuesta, tiene margen de error. Cuando la diferencia cabe en ese margen, ponemos «quizá». Si además es de menos de un 5 %, «no se nota». El INE publica <a href="https://www.ine.es/jaxiT3/Tabla.htm?t=65530">el error de los grandes sectores</a>, no el de cada oficio: el de cada grupo lo calculamos a partir de ahí, según su tamaño, y es una aproximación. Con ${jobs.length} grupos, dos o tres de los que damos por buenos pueden ser casualidad.</p>
<p>A qué grupo va cada oficio lo deciden las <a href="https://www.ine.es/daco/daco42/clasificaciones/cno11_notas.pdf">notas del INE</a>. Los nombres que faltan ahí salen de <a href="https://esco.ec.europa.eu/es">ESCO</a>, la lista de la Unión Europea; los dudosos los hemos quitado o los hemos puesto donde nos parecía más lógico.</p>
<p>Esta web está hecha con ayuda de Claude, la misma IA que sale en el dato del 75 %. Por eso cada estudio y cada tabla llevan su enlace: compruébalos.</p>
</section>
<section class="todos" id="todos">
<h2>todos los oficios</h2>
<p class="nota">Personas trabajando en España el último año, y cuántas más o menos que el año antes de ChatGPT.</p>
<ol>
${[...filas].sort((x, y) => dif(y) - dif(x) || y.b - x.b).map(j => `<li><a href="${base}${j.slug}/"><span>${esc(j.title)}</span><span>${mil(j.b)}</span><span>${signo(j)}</span></a></li>`).join('\n')}
</ol>
</section>`;

// ---------- imagen para compartir ----------
async function og(file, { series, titulo }) {
  const a = series[0], b = series[n], U = unidad(Math.max(a, b), 260), n0 = Math.round(a / U), n1 = Math.round(b / U), m = Math.max(n0, n1), L = 1120, A = 440;
  let f = 90, c; do { f -= .5; c = Math.floor(L / (f * 2.3)); } while (Math.ceil(m / c) * f * 1.3 > A);
  const w = L / c, letra = `font-family="Helvetica Neue, Helvetica, Arial, Liberation Sans, sans-serif"`;
  const t = (x, y, z, s, k) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${z}" ${letra} fill="${k}">${esc(s)}</text>`;
  const campo = Array.from({ length: m }, (_, i) => { const k = i % c, x = 40 + k * w, y = 158 + Math.floor(i / c) * f * 1.3 + f, mar = .45 + .55 * (.5 + .5 * Math.cos(k / c * 6.3 + i / c / (m / c) * 5));
    return i >= n1 ? `<rect x="${x.toFixed(1)}" y="${(y + f * .12).toFixed(1)}" width="${(f * 1.95).toFixed(1)}" height="1.5" fill="${AGUA}"/>` : (i >= n0 ? `<rect x="${(x - f * .1).toFixed(1)}" y="${(y - f * .88).toFixed(1)}" width="${(f * 2.15).toFixed(1)}" height="${(f * 1.15).toFixed(1)}" fill="${/up|down/.test(cara(a, b)) ? MAS : '#fff7c9'}"/>` : '') + `<g opacity="${i >= n0 ? 1 : mar.toFixed(2)}">${t(x, y, f, 'aquí', AGUA)}</g>`; }).join('');
  const corto = titulo.length > 54 ? titulo.slice(0, titulo.lastIndexOf(' ', 52)).replace(/[ ,]+$/, '').replace(/ (y|la|el|los|las|de|o)$/, '') + '…' : titulo;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${FONDO}"/>${t(40, 70, 40, corto, TINTA)}${t(40, 120, 32, `${mil(b)} personas. ${difer(a, b)}`, TINTA)}${campo}</svg>`)).png({ palette: true }).toFile(file);
}

// ---------- escribir ----------
await rm('dist', { recursive: true, force: true }); await mkdir('dist/og', { recursive: true }); await mkdir('dist/js');
await cp('css', 'dist/css', { recursive: true }); await cp('icon.svg', 'dist/icon.svg');
for (const f of ['plaza.js', 'texto.mjs']) await writeFile(`dist/js/${f}`, (await readFile(`js/${f}`, 'utf8')).replace(/from '(\.\/[\w.]+)'/g, `from '$1?v=${v}'`));
await writeFile('dist/nombres.json', JSON.stringify({ jobs: jobs.map(j => [j.code, j.slug, j.title, j.words]), names: nombres }));
const home = pagina({ title: site.title, desc: site.description, code: '5', series: T, lugar: 'trabajando en España', main: `<div class="dos">${inicio.replace('<section class="todos"', '</div>\n<section class="todos"')}` });
await writeFile('dist/index.html', home);
await writeFile('dist/404.html', home.replace('<main id="lee">', '<main id="lee">\n<section><p>Esa dirección no existe. Busca tu oficio arriba.</p></section>'));
for (const j of filas) { const d = `dist/${j.slug}`; await mkdir(d); await writeFile(`${d}/index.html`, pagina({ slug: j.slug, title: `${j.title}: ¿sigue ahí?`, desc: `${mil(j.b)} personas trabajan en ${j.title} en España. ${difer(j.a, j.b).replace(/^./, x => x.toUpperCase())}.`, code: j.code, series: epa.jobs[j.code], lugar: `en ${j.title}`, varios: j.includes.length > 1, main: oficio(j) })); }
await Promise.all([og('dist/og/inicio.png', { code: '5', series: T, titulo: site.title }), ...filas.map(j => og(`dist/og/${j.slug}.png`, { code: j.code, series: epa.jobs[j.code], titulo: j.title }))]);
console.log(`dist/: ${filas.length + 1} páginas. Más gente ${cu('up')}, igual ${cu('same')}, quizá ${cu('quiza')}, menos ${cu('down')}`);
