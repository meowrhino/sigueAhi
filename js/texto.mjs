// Cuentas y frases que usan igual el build y el navegador. Los números vienen en miles de personas.
export const puntos = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
export const mil = n => puntos(Math.round(n) * 1000);
export const pct = (a, b) => Math.round((b / a - 1) * 100);
export const TRIM = ['marzo', 'junio', 'septiembre', 'diciembre'];
export const hasta = e => `${TRIM[e.at(-1) - 1]} de ${e.slice(0, 4)}`;
// La encuesta tiene margen de error. Una diferencia cuenta solo si pasa de 1,96 errores típicos (el 95 % de siempre).
// El INE da el error de los grandes sectores (tabla 65530, tercer trimestre de 2026): agricultura 3,23 %, industria 1,67 %,
// construcción 2,31 %. Los tres dan una varianza de 0,8 por cada mil personas; en la media de cuatro trimestres, unos 0,6.
// shortcut: se supone igual para cada oficio; si el INE publica el error por oficio, usar el suyo.
export const margen = (a, b) => 1.96 * Math.sqrt(.6 * (a + b));
// up, down: seguro. same: menos de un 5 %, no se nota. quiza: parece que sube o baja, pero cabe en el margen de error.
export const cara = (a, b) => Math.abs(b - a) >= margen(a, b) ? (b > a ? 'up' : 'down') : Math.abs(b / a - 1) < .05 ? 'same' : 'quiza';
export const cuantas = (a, b) => { const d = Math.round(b) - Math.round(a); return `${mil(Math.abs(d))} ${d > 0 ? 'más' : 'menos'}`; };
export const difer = (a, b) => ({ same: 'no se nota diferencia con antes de ChatGPT', quiza: `quizá ${cuantas(a, b)} que antes de ChatGPT`, up: `${cuantas(a, b)} que antes de ChatGPT`, down: `${cuantas(a, b)} que antes de ChatGPT` })[cara(a, b)];
// Cuánta gente vale cada «aquí» para que quepan como mucho «tope».
export const unidad = (max, tope) => [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200].find(u => max / u <= tope);
export const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
// «pintor/a artístico/a» son dos: pintor artístico, pintora artística. «actor/actriz», también.
const ella = (a, b) => b !== 'a' ? b : /[oe]$/.test(a) ? a.slice(0, -1) + 'a' : a + 'a';
export const formas = w => w.includes('/') ? [w.replace(/(\S+)\/(\S+)/g, '$1'), w.replace(/(\S+)\/(\S+)/g, (_, a, b) => ella(a, b))] : [w];
