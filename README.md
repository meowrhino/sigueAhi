# ¿sigue ahí mi trabajo?

Escribes tu oficio y ves cuánta gente trabaja en él en España, antes y después de ChatGPT. Lo contrario de las webs que dan miedo con la IA, con datos de verdad, también cuando no son buenos.

https://meowrhino.github.io/sigueAhi/

## Ponerlo al día

El INE publica la encuesta cada tres meses (finales de enero, abril, julio y octubre).

1. `npm run ine` baja las cifras a `data/epa.json`. Si falta algo, para y lo dice.
2. `npm run build` monta la web en `dist/`.
3. Commit y push: se publica sola.

Los estudios citados en la portada están escritos a mano en `build/build.mjs`: hay que releerlos de vez en cuando.

## Dónde está cada cosa

| archivo | qué es |
|---|---|
| `data/jobs.json` | los 62 grupos de oficios del INE: nombre (`title`), palabras del buscador (`words`) y un texto propio si hace falta (`text`) |
| `data/epa.json` | las cifras, en miles de personas; cada una es la media de cuatro trimestres |
| `data/names.json` | 11.299 nombres de oficios de ESCO, hecho una sola vez: solo los que la tabla del INE lleva a un único grupo; no se toca |
| `build/build.mjs` | la web entera: textos, estudios citados e imagen para compartir |
| `js/plaza.js` | los «aquí», la barra del tiempo y el buscador |
| `js/texto.mjs` | cuentas y margen de error |

Un oficio que no sale en el buscador se añade a `words` de su grupo: `"camarero/a"` vale por los dos.

## De dónde salen los datos

- INE, Encuesta de Población Activa, tablas 65134 (oficio), 65135 (edad) y 65530 (error).
- ESCO, clasificación de oficios de la Comisión Europea, pasada a la del INE con su tabla de correspondencias.

El INE no publica el error de cada oficio. `margen()` lo calcula a partir del de tres sectores: es una aproximación.

A qué grupo va cada oficio sale de las [notas del INE](https://www.ine.es/daco/daco42/clasificaciones/cno11_notas.pdf). Antes de añadir una palabra, buscarla ahí: «ilustradora» va con diseño, no con cultura.
