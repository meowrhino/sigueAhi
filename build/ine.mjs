// Trae del INE los ocupados por oficio y escribe data/epa.json. Se lanza a mano cuando sale un trimestre nuevo:
//   node build/ine.mjs
// Cada punto es la media de cuatro trimestres: quita la temporada (el verano en los bares) y parte del ruido de la encuesta.
import { readFile, writeFile } from 'node:fs/promises';
const API = 'https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/';
const FROM = [2021, 4]; // el primer año completo acaba en septiembre de 2022; ChatGPT salió el 30 de noviembre
const jobs = JSON.parse(await readFile('data/jobs.json', 'utf8'));
const get = async t => { const r = await fetch(`${API}${t}?nult=60&tip=AM`, { signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error(`El INE contesta ${r.status} para la tabla ${t}`); return r.json(); };
const key = d => d.Anyo * 4 + Number(d.T3_Periodo[1]) - 1, first = FROM[0] * 4 + FROM[1] - 1;
const year = (s, name) => {
  const v = new Map(s.Data.map(d => [key(d), d.Valor])), last = Math.max(...v.keys()), out = [];
  for (let k = first + 3; k <= last; k++) {
    const q = [0, 1, 2, 3].map(i => v.get(k - i));
    if (q.some(x => typeof x !== 'number')) throw new Error(`Falta un trimestre en «${name}»`);
    out.push(Math.round(q.reduce((a, b) => a + b) * 2.5) / 10);
  }
  return out;
};
const [all, ages] = await Promise.all([get(65134), get(65135)]), by = new Map(all.map(s => [s.COD, s]));
const one = (cod, name) => { const s = by.get(cod); if (!s) throw new Error(`El INE ya no tiene la serie ${cod} (${name})`); return year(s, name); };
const total = one('EPA400755', 'Total');
const jobsOut = Object.fromEntries(jobs.map(j => [j.code, one(j.series, j.title)]));
const sum = Object.values(jobsOut).reduce((a, v) => a + v.at(-1), 0);
if (Math.abs(sum / total.at(-1) - 1) > .005) throw new Error(`Los 62 grupos suman ${sum} y el total es ${total.at(-1)}: hay una serie mal puesta`);
// jóvenes de 20 a 29 años en oficios técnicos y profesionales (grandes grupos 2 y 3)
const young = ages.filter(s => /Ambos sexos\. De 2[05] a 2[49] años\. Técnicos/.test(s.Nombre)).map(s => year(s, s.Nombre));
const todos = ages.filter(s => /Ambos sexos\. De 2[05] a 2[49] años\. Total/.test(s.Nombre)).map(s => year(s, s.Nombre));
if (todos.length !== 2) throw new Error(`Esperaba 2 series de jóvenes en total y hay ${todos.length}`);
if (young.length !== 4) throw new Error(`Esperaba 4 series de jóvenes y hay ${young.length}`);
const n = total.length, ends = Array.from({ length: n }, (_, i) => { const k = first + 3 + i; return `${Math.floor(k / 4)}-${k % 4 + 1}`; });
const suma = l => total.map((_, i) => Math.round(l.reduce((a, v) => a + v[i], 0) * 10) / 10);
await writeFile('data/epa.json', JSON.stringify({ source: 'INE, Encuesta de Población Activa, tablas 65134 y 65135', unit: 'miles de personas, media de cuatro trimestres', fetched: new Date().toISOString().slice(0, 10), ends, total, young: suma(young), youngAll: suma(todos), jobs: jobsOut }).replace(/("\d\d":)/g, '\n$1') + '\n');
console.log(`data/epa.json: ${jobs.length} oficios, de ${ends[0]} a ${ends.at(-1)}`);
