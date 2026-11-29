# Pendientes de Ticket Rush

Ideas y requerimientos para no olvidar. Salieron del chat con los amigos que juegan (22 oct 2026).
Cuando algo se termine, se marca con `[x]` y se anota el Pull Request o commit.

**Orden sugerido:** 1 → 2 → 3 → 4. Lo de arriba mejora la experiencia de todos y es rápido; lo de abajo cambia la jugabilidad y hay que probarlo con calma para no romper la dificultad.

---

## 1. Primero (rápido y para todos)

- [x] **Cerrar el PR #1 de Manuel (rama `design`)**: logo a 304×152 px e íconos en celular horizontal. Unido a `main` y publicado el 22 oct 2026 (merge `cf70b9d`).
- [x] **La ayuda se abre sola la primera vez** que alguien entra (y se recuerda en el navegador para que no vuelva a salir). Varios no vieron la cafetera ni leyeron instrucciones. *(Carlos, Manuel)*
- [x] **Reiniciar la tabla de líderes** *(Daniela)*: se hizo con **temporadas** (22 oct 2026). La Temporada 2 arrancó de cero; la Temporada 1 queda en la base y en un respaldo, y su campeón (AYES, 4174) sale en el salón de la fama. Para abrir otra temporada: botón en `/stats`.
- [x] **Revisar el puntaje #1** *(Carlos, Daniela)*: 4174 pts con 227 tickets en 15 min (~4 s por ticket y ~18 pts por ticket con combos). Más rápido que el resto (5,5–6,6 s) pero posible; el servidor ya limita los puntajes imposibles.
- [x] **La compañera se llama "Dani"** (en frases, tips y en la ayuda). *(Carlos)*
- [x] **Frases nuevas** (excepto la de la chismosa, que espera a que exista el personaje):
  - Jefe: "Uy, venga le digo" *(Daniela)*, "Hoy te tienes que quedar conmigo hasta las 8 para terminar un informe" *(Daniela)*.
  - Contra los de TI (jefe o chismosa): "Usted es solo reiniciar el PC" *(Jesús)*, "Tanto que le pagan solo por reiniciar", "Los de TI no hacen nada", "La de TI entró por palanca" *(Daniela)*.
  - Chismosa al jefe: "Jefe, los de TI están jugando Minecraft" *(Daniela)*.
- [ ] **Preguntarle a Daniela** qué quería "más grande" (mandó una imagen que no quedó en el chat).

## 2. Después: animaciones de Manuel

- [x] **Integrar los spritesheets chibi** (22 oct 2026): caminar, correr con turbo y acciones especiales (jugadora celebra al ascender, jefe/Gerente se enoja al alcanzarte, Dani enamorada al distraer al jefe). Limpieza con `scripts/preparar_chibi.py`; izquierda = reflejo. Pendiente opcional: cuadros caminando hacia arriba/abajo si Manuel los hace.
- [x] **Decidir: ¿Gerente sí o no?** Decidido (22 oct 2026): **el Gerente se queda** (aparece al llegar a Jefe de TI). El sprite de la chismosa de Manuel es para el **compañero sapo** (sección 3), no reemplaza al Gerente. Para las animaciones, el Gerente puede salir como variante de colores del jefe chibi.
- [x] **Decidir el vestido de Dani**: se probó el vestido rosado de Manuel (22 oct 2026).

## 2b. Nuevas ideas (22 oct 2026, segunda ronda del chat)

Orden sugerido: frases + días → intro cómic → señora del aseo → comodines.

- [x] **Frases nuevas del jefe:** "Renunció Pepito y borró las BD", "No hay documentación".
- [x] **Los rangos son "días" con transición tipo película** (22 oct 2026: cartel a pantalla completa, pausa la partida, se salta con una tecla o un toque): "Día 1" como practicante → cartel *"1 año después"* al pasar a Analista → *"5 años después"* al llegar a Jefe de TI ("cada día trae su afán", Alex). Reemplaza o acompaña el cartel de "¡ASCENSO!". No cambia la dificultad.
- [x] **Intro tipo cómic** (22 oct 2026, viñetas de Manuel en `arte/intro/comic.jpg`, recortadas con `scripts/preparar_intro.py`): 4 ilustraciones con slider (deslizar/flechas), botón "Saltar", se ve una sola vez (recordado en el navegador) y se puede volver a ver desde AYUDA. **Necesita las 4 ilustraciones de Manuel.** Cargarlas como archivos aparte (no dentro del HTML) para no hacer pesado el juego.
- [x] **El escenario cambia con cada ascenso** (22 oct 2026): Practicante = la oficina de siempre · Analista = área de TI moderna (alfombra azul, portátiles, tablero de sprint, atardecer, máquina de snacks y agua) · Jefe de TI = piso ejecutivo (madera, alfombras vinotinto, monitores anchos, ciudad de noche, cuadro, biblioteca). Los muebles no se mueven, así que la dificultad no cambia.
- [x] **Señora del aseo** 🧹: pasea por la oficina y "desconecta cosas"; los tickets aparecen en el puesto por donde ella pasó. Si los tickets salen con la misma frecuencia (solo cambia dónde), no toca la dificultad.
  - **Lanzada el 25 oct 2026 con la Temporada 4**: hoja de ejemplo de Manuel (`arte/chibi/aseo.png`: camina con escoba · barre · desconecta un cable), a color desde el 29 oct 2026 (antes en gris).
- [x] **Comodines / excusas para defenderse del jefe:** "Tengo cita médica", "Voy por el boletín escolar", "Voy al baño", "Le dije que había que hacer un DRP", "Yo pedí otro servidor", "El proveedor de internet se cayó".
  - Propuesta: se **compran con puntos** en la transición entre días (mini tienda en el cartel de "1 año después").
  - Propuesta para no agregar botones: si tienes un comodín y el jefe te alcanza, **se usa solo**: la jugadora dice la excusa, el jefe se va y no pierdes la vida.
  - **Ojo: cambia la dificultad** (hace más fácil al jefe). Probarlo y aprobarlo antes, como la curva.
  - **Lanzado el 23 oct 2026 con la Temporada 3**: se decidió que se **recogen en el mapa** (una hojita que brilla en el piso, lejos de la jugadora y del jefe), máximo **1** guardada, se usa sola al ser alcanzada (no pierdes vida ni avance). Tiempos: primera a los 40 s, luego cada 60 s, dura 10 s en el piso (`EXCUSE` en el código; ajustarlos ahí si se siente muy fácil o muy difícil).
  - **Tienda lanzada el 25 oct 2026 con la Temporada 4 (idea de Alex)**: las excusas **ya no salen en el piso: se compran** con puntos en la **tienda de la oficina**, que se abre al ascender (después del cartel de "1 año / 5 años después"). Lo comprado se descuenta del puntaje. Excusa 100 pts (desde Analista, máximo 1) · Contratar pasante 250 pts (en Jefe de TI). Precios en `SHOP`.

## 3. Personajes nuevos (cambian la jugabilidad)

- [x] **Compañera chismosa / coordinadora / "sapo lambón"** que perjudica a la de TI. Aparecería **en un rango alto**. Su sprite es la "compañera chismosa" de `spritesheets-chibi-v2.zip` (moño, gafas, cárdigan lila; acción especial: chismear). *(Jesús, Daniela, Carlos)*
  - **Lanzado el 25 oct 2026**: aparece desde **Analista**; si te ve cerca 1,5 s (3 puntitos morados) grita "¡Jefe, los de TI están jugando Minecraft!" y el jefe va directo hacia ti 4 s; espera 15 s entre chismes (`SAPO` en el código). A color desde el 29 oct 2026 (hoja de la chismosa de Manuel).
- [x] **Pasante del SENA / auxiliar** que ayuda a la de TI. *(Daniela, Carlos)*
  - **Lanzado el 25 oct 2026**: se **contrata en la tienda** (250 pts) al llegar a **Jefe de TI**; va al ticket más lejano de la jugadora y lo arregla solo a 0,35 de su velocidad, sin dar puntos (`PASANTE` en el código). Muñequito **provisional a color** desde el 29 oct 2026: camiseta verde SENA, jean y gorra verde (el jefe rejuvenecido, `scripts/crear_provisionales.py`); **falta la hoja de Manuel** (`arte/chibi/pasante.png`).
- [ ] *(Opcional)* **Variedad de jefes**: que no siempre sea calvo (más gordo, más joven…). *(Esposito, Carlos)*

## 4. Ambientación

- [x] **Oficina cálida de día** (23 oct 2026, PR #3 de Manuel): paredes crema, persianas, cubículos con sillas, archivadores, tablón; muebles desde `sprites/oficina.png` (`scripts/crear_oficina.py`). Sin cambios en choques ni dificultad.
  - [ ] Ajustes pedidos a Manuel en el PR #3: diferenciar más **Analista** de Practicante · cafetera más visible (destello y vapor como antes) · **matas que crezcan** por rango · *(opcional)* Halloween más oscuro.
- [x] **PR #4 de Manuel** (unido el 28 oct 2026): estudio de sprites (`tools/sprites/`), protagonista que camina en 4 direcciones con camisa cobalto y halo rosa, celebración al completar un ticket, pantallas con código mientras se arregla, oficina detallada (`sprites/oficina_detallada.png`) y disfraces de Halloween en `sprites/halloween/`.
  - [x] **Muebles distintos por rango** (28 oct 2026): `scripts/crear_oficina_rangos.py` recolorea escritorio y cafetera (Analista: blanco y azul · Jefe de TI: caoba y vinotinto) y las matas crecen 12 % y 25 % al ascender (solo dibujo; la maceta choca igual).
  - [x] Excusas: la hojita lleva marco oscuro y brillo verde para verse sobre el piso claro.

- [x] **Temporadas**: Halloween en octubre (brujas, calabazas) y Navidad en diciembre (decoración, gorros). *(Jesús)*
  - [x] **Halloween** (23 oct 2026): se prende solo del 23 oct al 1 nov, adornos distintos en los 3 escenarios y disfraces (jefe vampiro, gerente diablo, Dani bruja). Probar con `?tema=halloween`.
  - [x] **Navidad** (24 nov 2026): se prende sola del 1 dic al 6 ene (Reyes). Luces de colores, nieve en las ventanas, medias, natilla con buñuelos y regalos en los escritorios, corona / arbolito / velitas según el rango. Disfraces: jefe Papá Noel, Gerente reno, Dani duende, chismosa gorro de lana, aseo moño, pasante gorro verde, jugadora ramita de acebo (`sprites/navidad/`, `node scripts/preparar_octubre.cjs navidad`). Probar con `?tema=navidad`. Prueba: `node tests/navidad.cjs`. Publicada en ticketrush.online el 28 nov 2026.
- ~~**Puertas con letreros chistosos** en la oficina (Il Palazzo, Condoricosas, cuarto de las escobas). *(Manuel)*~~ → descartado (29 nov 2026): el juego es para cualquier persona en el mundo, así que la oficina se mantiene genérica, sin chistes locales.

## 5. Música y sonido 🎵 *(Alex, con su Claude — 23 oct 2026)*

Idea original: música 8 bits estilo NES, generada con Web Audio en el mismo HTML (2 canales de onda cuadrada, triangular de bajo, ruido de batería), melodías **originales**. Alex trabaja en su rama y abre PR (pendiente: que cree su cuenta de GitHub y agregarlo como colaborador).

**28 nov 2026 — decisión de Nelly:** mientras Alex no aparezca, la música final son los MP3 de ElevenLabs (`musica/`, prompts en
`musica/prompts-flow-music.md`). Se comprimen a 96 kbps con `cd scripts && python preparar_musica.py` (necesita ffmpeg) y el juego
carga `musica/web/` aparte (no van dentro del HTML). Suena **una pista a la vez** y se cambia según lo que pasa (no se mezclan capas,
así no se desfasan); los bucles siguen donde iban al volver. Si Alex hace la versión sintetizada, se reemplaza.
Publicada en ticketrush.online el 28 nov 2026 (`musica/web/` va en `/var/www/juego/musica/web/`).

**29 nov 2026 — música propia:** el plan gratis de ElevenLabs (y el de Google Flow Music) no permite uso comercial, y con Ko-fi el juego
lo sería. Por eso la música pasó a ser **original, escrita en código** (`src/chip-music.js`): la idea de Alex hecha realidad, con las
mismas 20 piezas y los mismos momentos. Sin archivos, sin licencias, ~30 KB. Los MP3 de ElevenLabs ya no se usan.

- [x] **Música del nivel 1** con **variaciones** para Analista y Jefe de TI (03/04/05).
- [x] ~~Botón MÚSICA: SI/NO aparte~~ → decidido: **el mismo botón SONIDO** apaga la música ("nada de botones extra"). Arranca con el primer toque; se pausa con la ayuda, el aviso de girar el celular o la pestaña oculta.
- [x] **Fanfarrias**: "DÍA 1" (09), ascenso "1 año / 5 años después" (10a/10b), fin del juego (11), nuevo récord personal (12).
- [x] **Intro cómic**: una pista por viñeta (02a–02d).
- [x] **Menú**: música de ascensor (01).
- [x] **Música que reacciona**: "¡apúrate!" cuando un ticket tiene la barra en rojo (06a/b/c según el rango), batería cuando el jefe persigue (07), romántica cuando Dani lo distrae (08). En temporada, el nivel 1 usa la versión Halloween (13) o Navidad (14).
- [ ] **Escuchar todo con audífonos** (la consola nueva) y anotar qué pieza ajustar: melodía, tempo o volumen se cambian en `src/chip-music.js`.
- [x] Licencia de ElevenLabs revisada (29 nov 2026): plan gratis = solo uso no comercial. **Resuelto con música propia**: ya no depende de nadie y el Ko-fi puede volver.
- [x] MP3 de ElevenLabs borrados del repo (29 nov 2026), con `scripts/preparar_musica.py`.
  - [x] Borrados también de la VPS al publicar la música propia (29 nov 2026). Quedan en el historial de git (commit `7690afa`).
- **Ojo:** la música no cambia la dificultad (no tocar `CURVE`, tiempos ni velocidades). Revisar el PR antes del merge.

## Decisiones pendientes

- [ ] **Ko-fi**: a qué cuenta debe apuntar el enlace de donaciones. Manuel lo quitó al ajustar el PR #1; hoy el juego no tiene enlace. Cuando se defina la cuenta, se vuelve a agregar.

## Detalles menores

- [ ] El color de la chaqueta de la jugadora cambia un poco al empezar a arreglar (las hojas de Manuel tienen tonos distintos). Igualar en el script o pedir a Manuel el mismo tono. *(Pedido a Manuel en la tarea #2.)*
- [ ] Animaciones caminando hacia arriba/abajo, si Manuel las hace. *(Pedido a Manuel en la tarea #2.)*

## Ya decidido

- **El turbo sigue siendo café** (se habló de Coca-Cola, pero ganó el café colombiano y así se evitan problemas de marca registrada).
- **La dificultad aprobada no se cambia sin hablarlo** (ver README).
- **Dominio ticketrush.online (29 oct 2026)**: la dirección vieja (sslip.io) muestra `stats/mudanza.html`, que lleva el apodo y la ficha del navegador al dominio nuevo (en el `#`, que no viaja a ningún servidor); el juego la adopta y `/api/merge` une las dos fichas. Además la tabla junta en una línea a quienes tienen el mismo apodo.
