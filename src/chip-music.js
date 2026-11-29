/* Música propia de Ticket Rush: una consola de 8 bits en código (2 pulsos, triángulo y ruido) y sus partituras.
   Todo es original y del juego: no hay archivos de audio ni licencias de terceros.
   Partituras: "nota/duración" → c5/8 = Do5 corchea · 4 negra · 2 blanca · 1 redonda · 16 semicorchea · 32 fusa ·
   punto = con puntillo · r = silencio · # = sostenido. Cada compás de 4/4 suma 4 tiempos (tests/musica.cjs lo revisa).
   El juego solo decide QUÉ suena (musWant en game_template.html); esto no toca la partida ni la dificultad. */
(function (root) {
  'use strict';
  var PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function midi(s) { var m = /^([a-g])(#?)(-?\d)$/.exec(s); if (!m) throw Error('Nota inválida: ' + s); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] ? 1 : 0); }
  function len(t) { var dot = t.charAt(t.length - 1) === '.', n = parseInt(t, 10); if (!(n > 0)) throw Error('Duración inválida: ' + t); return (4 / n) * (dot ? 1.5 : 1); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // Melodía: compases separados por "|". o = { ch, v (volumen), tr (transponer), at (tiempo inicial), vib (vibrato), duty }
  function mel(str, o) {
    var out = [], b = o.at || 0;
    str.split('|').forEach(function (bar) {
      var start = b;
      bar.trim().split(/\s+/).forEach(function (tok) {
        if (!tok) return;
        var p = tok.split('/'), d = len(p[1]);
        if (p[0] !== 'r') out.push({ ch: o.ch, b: b, d: d, m: midi(p[0]) + (o.tr || 0), v: o.v, vib: o.vib, gate: o.gate });
        b += d;
      });
      if (Math.abs(b - start - 4) > 1e-9) throw Error('Compás que no suma 4 tiempos (' + (b - start) + '): ' + bar.trim());
    });
    return out;
  }
  // Acordes: "C Am F G7 Bbmaj7 F#m Bdim" → raíz en la octava 2 + intervalos.
  var Q = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6] };
  function chord(name) {
    var m = /^([A-G])([#b]?)(.*)$/.exec(name), r = 36 + PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    if (!(m[3] in Q)) throw Error('Acorde inválido: ' + name);
    return { r: r, iv: Q[m[3]] };
  }
  // Repite un patrón sobre una lista de acordes. pat = [[tiempo, intervalo, duración], ...]; "3" = tercera del acorde, "5" = quinta.
  function overChords(list, unit, pat, o) {
    var out = [];
    list.split(/\s+/).forEach(function (name, i) {
      if (name === '-') return;
      var c = chord(name);
      pat.forEach(function (p) {
        var iv = p[1] === '3' ? c.iv[1] : p[1] === '5' ? c.iv[2] : p[1] === '7' ? (c.iv[3] || 12) : p[1];
        out.push({ ch: o.ch, b: (o.at || 0) + i * unit + p[0], d: p[2], m: c.r + iv + (o.tr || 0), v: o.v, gate: o.gate });
      });
    });
    return out;
  }
  // Arpegio: recorre las notas del acorde (en orden "steps", índices sobre el acorde ampliado) a paso fijo.
  function arp(list, unit, steps, step, o) {
    var out = [];
    list.split(/\s+/).forEach(function (name, i) {
      if (name === '-') return;
      var c = chord(name), ext = c.iv.concat(c.iv.map(function (x) { return x + 12; }), c.iv.map(function (x) { return x + 24; }));
      for (var k = 0; k * step < unit - 1e-9; k++) {
        out.push({ ch: o.ch, b: (o.at || 0) + i * unit + k * step, d: step * 0.9, m: c.r + ext[steps[k % steps.length]] + (o.tr || 0), v: o.v });
      }
    });
    return out;
  }
  // Batería: un compás = 16 casillas (semicorcheas). K bombo · S caja · h platillo · o platillo abierto · x choque ·
  // r aro (rim) · g güiro · j cascabeles · t tom · . nada. Las letras en minúscula suenan suave si van en casilla impar.
  var KIND = { K: 'kick', S: 'snare', h: 'hat', o: 'ohat', x: 'crash', r: 'rim', g: 'guiro', j: 'jingle', t: 'tom' };
  function drums(bars, o) {
    var out = [];
    bars.forEach(function (bar, i) {
      for (var s = 0; s < bar.length; s++) {
        var k = KIND[bar.charAt(s)];
        if (k) out.push({ ch: 'noise', b: (o && o.at || 0) + i * 4 + s * 0.25, k: k, soft: s % 2 === 1 });
      }
    });
    return out;
  }
  function rep(arr, n) { var r = []; for (var i = 0; i < n; i++) r = r.concat(arr); return r; }
  // Segunda voz: la melodía una tercera abajo dentro de la escala (para Analista).
  function third(events, keyPc, minor, o) {
    var scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    return events.map(function (e) {
      var rel = ((e.m - keyPc) % 12 + 12) % 12, deg = scale.indexOf(rel);
      var down = deg < 0 ? 3 : (rel - scale[(deg + 5) % 7] + 12) % 12 || 12;  // dos grados abajo
      return { ch: o.ch, b: e.b, d: e.d, m: e.m - down + (o.tr || 0), v: o.v };
    });
  }
  function flat(a) { return [].concat.apply([], a); }

  /* ============================ PARTITURAS ============================ */
  var S = {};
  // Tema principal (Practicante): el mismo motivo vuelve en Analista, Halloween y Navidad.
  var THEME = 'e5/8 g5/8 c6/4 b5/8 g5/8 e5/4 | a5/8 c6/8 e6/4 d6/8 c6/8 a5/4 | f5/8 a5/8 c6/8 a5/8 g5/8 f5/8 e5/8 f5/8 | g5/4. d5/8 g5/8 a5/8 b5/4 |' +
    'e5/8 g5/8 c6/4 b5/8 g5/8 e5/4 | a5/8 c6/8 e6/4 g6/8 e6/8 c6/4 | f6/8 e6/8 d6/8 c6/8 b5/8 g5/8 a5/8 b5/8 | c6/2. r/4 |' +
    'a5/8 a5/8 c6/8 a5/8 f5/4 r/8 f5/8 | b5/8 b5/8 d6/8 b5/8 g5/4 r/8 g5/8 | g5/8 b5/8 e6/4 d6/8 b5/8 g5/4 | a5/8 c6/8 e6/8 c6/8 a5/2 |' +
    'f5/8 a5/8 c6/8 f6/8 e6/4 c6/4 | d6/8 b5/8 g5/8 b5/8 d6/4 g6/4 | f6/8 e6/8 d6/8 a5/8 b5/8 c6/8 d6/8 b5/8 | c6/4 g5/8 e5/8 c5/4 g4/4';
  var THEME_CH = 'C C Am Am F F G G C C Am Am F G C C F F G G Em Em Am Am F F G G Dm G C G';
  var OCT_BASS = [[0, 0, 0.45], [0.5, 12, 0.45], [1, 7, 0.45], [1.5, 12, 0.45]];
  var ARP_UP = [0, 1, 2, 3, 2, 1, 0, 1];
  function rock(n, busyFrom) {  // batería del nivel 1
    var bars = [];
    for (var i = 0; i < n; i++) bars.push(i === n - 1 ? 'K.h.S.h.K.h.SSSS' : i >= busyFrom ? 'K.hhS.hhK.KhS.hh' : 'K.h.S.h.K.h.S.h.');
    return bars;
  }

  // 03 · Nivel 1, Practicante — Do mayor, 120, 16 compases
  S.lvl0 = { bpm: 120, bars: 16, loop: true, duty: { p1: 0.25, p2: 0.125 }, ev: flat([
    mel(THEME, { ch: 'p1', v: 0.17, vib: true }),
    overChords(THEME_CH, 2, OCT_BASS, { ch: 'tri', v: 0.42 }),
    arp(THEME_CH.split(' ').slice(8).join(' '), 2, ARP_UP, 0.25, { ch: 'p2', v: 0.055, tr: 24, at: 16 }),
    drums(rock(16, 8))
  ]) };

  // 04 · Nivel 2, Analista — Re mayor, 135: el tema un tono arriba, a dos voces y con más batería
  var ANALISTA = mel(THEME, { ch: 'p1', v: 0.16, tr: 2, vib: true });
  var ANA_CH = 'D D Bm Bm G G A A D D Bm Bm G A D D G G A A F#m F#m Bm Bm G G A A Em A D A';
  S.lvl1 = { bpm: 135, bars: 16, loop: true, duty: { p1: 0.25, p2: 0.25 }, ev: flat([
    ANALISTA,
    third(ANALISTA, 2, false, { ch: 'p2', v: 0.075 }),
    overChords(ANA_CH, 2, [[0, 0, 0.22], [0.25, 0, 0.22], [0.5, 12, 0.45], [1, 7, 0.22], [1.25, 7, 0.22], [1.5, 12, 0.45]], { ch: 'tri', v: 0.42 }),
    drums(rep(['K.hhS.hhK.KhS.hh', 'K.hhS.hhK.KhS.hh', 'K.hhS.hhK.KhS.hh', 'K.hhS.hhK.Kht.tt'], 3).concat(['K.hhS.hhK.KhS.hh', 'K.hhS.hhK.KhS.hh', 'K.hhS.hhK.KhS.hh', 'K.S.S.SSK.SSSSSS']))
  ]) };

  // 05 · Nivel 3, Jefe de TI — La menor, 150: más dramático, saltos grandes y bajo pulsante
  var JEFE = 'a5/8 e5/8 a5/8 b5/8 c6/4 b5/8 a5/8 | c6/8 a5/8 f5/8 a5/8 c6/4 e6/4 | d6/8 b5/8 g5/8 b5/8 d6/4 g6/4 | g#5/4. b5/8 e6/2 |' +
    'a5/8 e5/8 a5/8 b5/8 c6/4 e6/8 d6/8 | c6/8 a5/8 f5/8 c6/8 f6/4 e6/4 | d6/8 f6/8 a6/8 f6/8 e6/8 g#6/8 b6/8 g#6/8 | a6/2 e6/4 a5/4 |' +
    'f6/4 e6/8 d6/8 c6/4 a5/4 | g6/4 f6/8 e6/8 d6/4 b5/4 | e6/8 g6/8 c7/4 b6/8 g6/8 e6/4 | g#6/4. f#6/8 e6/4 d6/4 |' +
    'c6/8 b5/8 a5/8 e5/8 a5/8 c6/8 e6/8 a6/8 | f6/4. e6/8 d6/4 a5/4 | c6/8 d6/8 e6/8 f6/8 e6/8 d6/8 c6/8 b5/8 | g#5/4 b5/4 e6/4 e5/4';
  var JEFE_CH = 'Am Am F F G G E E Am Am F F Dm E Am Am F F G G C C E E Am Am Dm Dm F E E E';
  S.lvl2 = { bpm: 150, bars: 16, loop: true, duty: { p1: 0.25, p2: 0.125 }, ev: flat([
    mel(JEFE, { ch: 'p1', v: 0.16, vib: true }),
    arp(JEFE_CH, 2, [0, 1, 2, 1], 0.25, { ch: 'p2', v: 0.05, tr: 12 }),
    overChords(JEFE_CH, 2, [[0, 0, 0.22], [0.25, 12, 0.22], [0.5, 0, 0.22], [0.75, 12, 0.22], [1, 0, 0.22], [1.25, 12, 0.22], [1.5, 7, 0.22], [1.75, 12, 0.22]], { ch: 'tri', v: 0.4 }),
    drums(rep(['K.hKS.hhK.hKS.hS', 'K.hKS.hhKKhKS.hh', 'K.hKS.hhK.hKS.hS', 'K.hKS.hhK.t.tttt'], 3).concat(['K.hKS.hhK.hKS.hS', 'K.hKS.hhKKhKS.hh', 'K.hKS.hhK.hKS.hS', 'KSKSKSKSSSSSSSSS']))
  ]) };

  // 06 · "¡Apúrate!" (un ticket con la barra en rojo): misma tonalidad y tempo de su nivel, 4 compases con reloj
  function hurry(key, minor, bpm, chords) {
    var sc = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    function deg(d) { return key + 60 + sc[d % 7] + 12 * Math.floor(d / 7); }
    var lines = [[0, 2, 4, 2, 0, 2, 4, 7], [1, 3, 5, 3, 1, 3, 5, 8], [2, 4, 6, 4, 2, 4, 6, 9], [4, 7, 4, 7, 4, 7, 9, 11]], ev = [];
    lines.forEach(function (l, bar) { l.forEach(function (d, k) { ev.push({ ch: 'p1', b: bar * 4 + k * 0.5, d: 0.4, m: deg(d), v: 0.15 }); }); });
    for (var t = 0; t < 16; t += 0.25) ev.push({ ch: 'p2', b: t, d: 0.08, m: key + 84 + ((t * 4) % 2 ? 7 : 0), v: 0.04 });  // tic-tac
    return { bpm: bpm, bars: 4, loop: true, duty: { p1: 0.5, p2: 0.125 }, ev: ev.concat(
      overChords(chords, 4, [[0, 0, 0.4], [0.5, 0, 0.4], [1, 0, 0.4], [1.5, 0, 0.4], [2, 0, 0.4], [2.5, 0, 0.4], [3, 0, 0.4], [3.5, 12, 0.4]], { ch: 'tri', v: 0.42 }),
      drums(['KhhhShhhKhhhShhh', 'KhhhShhhKhhhShhh', 'KhhhShhhKhhhShhh', 'KhhhShhhKSKSSSSS'])) };
  }
  S.hurry0 = hurry(0, false, 120, 'C F G G');
  S.hurry1 = hurry(2, false, 135, 'D G A A');
  S.hurry2 = hurry(9, true, 150, 'Am Dm E E');

  // 07 · El jefe te persigue: batería y bajo que empujan (sin melodía), 140, 4 compases
  S.chase = { bpm: 140, bars: 4, loop: true, duty: { p2: 0.125 }, ev: flat([
    overChords('Am Am F E', 4, [[0, 0, 0.2], [0.25, 0, 0.2], [0.5, 12, 0.2], [0.75, 0, 0.2], [1, 0, 0.2], [1.25, 0, 0.2], [1.5, 12, 0.2], [1.75, 0, 0.2],
      [2, 0, 0.2], [2.25, 0, 0.2], [2.5, 12, 0.2], [2.75, 0, 0.2], [3, 7, 0.2], [3.25, 7, 0.2], [3.5, 12, 0.2], [3.75, 7, 0.2]], { ch: 'tri', v: 0.42 }),
    mel('r/4 e5/8 r/8 r/4 e5/8 r/8 | r/4 e5/8 r/8 r/4 f5/8 r/8 | r/4 f5/8 r/8 r/4 f5/8 r/8 | r/4 g#5/8 r/8 g#5/8 r/8 b5/8 r/8', { ch: 'p2', v: 0.06 }),
    drums(['K.KtS.KtK.KtS.Kt', 'K.KtS.KtK.KtS.SS', 'K.KtS.KtK.KtS.Kt', 'KKSSKKSStttttttt'])
  ]) };

  // 08 · Dani distrae al jefe: romántica y cursi, 100, 2 compases (dura lo que dura el enamoramiento)
  S.love = { bpm: 100, bars: 2, loop: false, duty: { p1: 0.5, p2: 0.125 }, ev: flat([
    mel('e5/4. g5/8 c6/4 b5/8 a5/8 | g5/4 e6/4 c6/2', { ch: 'p1', v: 0.16, vib: true }),
    arp('C Am F G', 2, [0, 1, 2, 3, 4, 3, 2, 1], 0.25, { ch: 'p2', v: 0.035, tr: 36 }),
    mel('c3/16 r/16 c3/16 r/16 r/2. | c3/16 r/16 c3/16 r/16 r/2.', { ch: 'tri', v: 0.4, gate: 0.6 })
  ]) };

  // 01 · Menú: bossa nova de ascensor, Fa mayor, 100, 16 compases
  var MENU_CH = 'Fmaj7 Fmaj7 Gm7 C7 Fmaj7 Dm7 Gm7 Fmaj7 Bbmaj7 Bbm Am7 Dm7 Gm7 C7 Fmaj7 Gm7';
  S.menu = { bpm: 100, bars: 16, loop: true, duty: { p1: 0.5, p2: 0.25 }, ev: flat([
    mel('a5/4. g5/8 f5/4 e5/4 | f5/2 r/4 c5/4 | d5/8 f5/8 a5/4. g5/8 f5/4 | e5/2. r/4 | a5/4. g5/8 f5/4 e5/4 | d5/4. e5/8 f5/4 a5/4 |' +
      'a#5/4 a5/8 g5/8 e5/4 g5/4 | f5/2. r/4 | d6/4. c6/8 a5/4 f5/4 | c#6/4. c6/8 a#5/2 | c6/4. a5/8 e5/4 g5/4 | f5/2 a5/4 c6/4 |' +
      'a#5/4. a5/8 g5/4 d5/4 | e5/4 g5/4 a#5/4 g5/4 | a5/4 f5/4 d5/4 f5/4 | g5/2 e5/4 c5/4', { ch: 'p1', v: 0.13, tr: -12, vib: true }),
    overChords(MENU_CH, 4, [[0, 0, 1.4], [1.5, 7, 0.45], [2, -5, 1.4], [3.5, 0, 0.45]], { ch: 'tri', v: 0.38 }),
    overChords(MENU_CH, 4, [[0.5, '3', 0.3], [1.5, '7', 0.3], [2.5, '3', 0.3], [3, '7', 0.3]], { ch: 'p2', v: 0.05, tr: 24 }),
    drums(rep(['K.h.rhh.K.hr.hh.', 'K.h.r.hrK.h.rhh.'], 8))
  ]) };

  // 02 · Intro cómic, una pieza por viñeta (no se repiten)
  S.intro0 = { bpm: 120, bars: 4, loop: false, duty: { p1: 0.125, p2: 0.25 }, ev: flat([  // el despertador
    mel('c6/16 e6/16 c6/16 e6/16 r/4 c6/16 e6/16 c6/16 e6/16 r/4 | c6/16 e6/16 c6/16 e6/16 r/4 c6/16 e6/16 c6/16 e6/16 r/4 | g5/4. f5/8 e5/4 d5/4 | c5/16 e5/16 g5/16 c6/16 e6/2.', { ch: 'p1', v: 0.13 }),
    mel('r/1 | r/1 | c4/2 b3/2 | c4/16 e4/16 g4/16 c5/16 g5/2.', { ch: 'p2', v: 0.07 }),
    mel('r/1 | r/1 | c3/2 g2/2 | c3/1', { ch: 'tri', v: 0.42 }),
    drums(['................', '................', '................', 'x...S...K.......'])
  ]) };
  S.intro1 = { bpm: 120, bars: 4, loop: false, duty: { p1: 0.25, p2: 0.5 }, ev: flat([  // el bus apurado
    mel('c5/16 c5/16 e5/16 g5/16 a5/8 g5/8 e5/16 e5/16 g5/16 c6/16 d6/8 c6/8 | e6/8 d6/8 c6/8 a5/8 g5/8 e5/8 d5/8 e5/8 |' +
      'c5/16 c5/16 e5/16 g5/16 a5/8 g5/8 e5/16 e5/16 g5/16 c6/16 d6/8 c6/8 | f5/8 r/8 f5/8 r/8 g5/2', { ch: 'p1', v: 0.15 }),
    mel('r/1 | r/1 | r/1 | d5/8 r/8 d5/8 r/8 b4/2', { ch: 'p2', v: 0.09 }),
    overChords('C F C G', 4, [[0, 0, 0.4], [0.5, 12, 0.4], [1, 0, 0.4], [1.5, 12, 0.4], [2, 0, 0.4], [2.5, 12, 0.4], [3, 0, 0.4], [3.5, 12, 0.4]], { ch: 'tri', v: 0.4 }),
    drums(['KhhhShhhKhhhShhh', 'KhhhShhhKhhhShhh', 'KhhhShhhKhhhShhh', 'K...S...x.......'])
  ]) };
  S.intro2 = { bpm: 80, bars: 4, loop: false, duty: { p1: 0.5, p2: 0.125 }, ev: flat([  // el cafecito
    mel('e5/4 g5/4 c6/2 | b5/4 a5/4 g5/2 | a5/4 f5/4 e5/4 d5/4 | c5/1', { ch: 'p1', v: 0.14, vib: true }),
    arp('C G F C', 4, [0, 1, 2, 1], 0.5, { ch: 'p2', v: 0.035, tr: 36 }),
    mel('c3/2 e3/2 | g2/2 b2/2 | f2/2 g2/2 | c3/1', { ch: 'tri', v: 0.36 })
  ]) };
  S.intro3 = { bpm: 120, bars: 4, loop: false, duty: { p1: 0.25, p2: 0.5 }, ev: flat([  // "¡se cayó el internet!"
    mel('c5/8 e5/8 g5/8 c6/8 e6/8 g6/8 c7/32 f#6/32 a#5/32 d#7/32 c4/32 g#6/32 b3/32 f7/32 | r/4 c4/2. |' +
      'g5/8 c6/8 g5/8 c6/8 g5/8 c6/8 g5/8 c6/8 | g#5/8 c#6/8 g#5/8 c#6/8 a5/8 d6/8 a5/8 d6/8', { ch: 'p1', v: 0.14 }),
    mel('r/1 | r/4 d#4/2. | r/1 | r/1', { ch: 'p2', v: 0.1 }),
    mel('r/1 | c2/1 | c2/8 c2/8 c2/8 c2/8 c2/8 c2/8 c2/8 c2/8 | c#2/8 c#2/8 c#2/8 c#2/8 d2/8 d2/8 d2/8 d2/8', { ch: 'tri', v: 0.42 }),
    drums(['............hhhh', 'x...............', 'K...K...K...K...', 'K.S.K.S.SSSSSSSS'])
  ]) };

  // 09–12 · Fanfarrias (no se repiten)
  S.dia = { bpm: 120, bars: 2, loop: false, duty: { p1: 0.25, p2: 0.25 }, ev: flat([
    mel('g4/16 c5/16 e5/16 g5/16 c6/4 g5/8 c6/4. | r/1', { ch: 'p1', v: 0.16 }),
    mel('r/4 e5/4 e5/8 e5/4. | r/1', { ch: 'p2', v: 0.08 }),
    mel('c3/4 c3/4 g2/8 c3/4. | r/1', { ch: 'tri', v: 0.42 }),
    drums(['K...K...x.....SS', '................'])
  ]) };
  S.anio1 = { bpm: 120, bars: 2, loop: false, duty: { p1: 0.25, p2: 0.125 }, ev: flat([
    mel('d4/32 e4/32 f#4/32 a4/32 d5/32 e5/32 f#5/32 a5/32 a4/8 d5/8 f#5/8 a5/8 d6/4 | c#6/8 d6/8 e6/8 f#6/8 d6/2', { ch: 'p1', v: 0.15 }),
    mel('r/4 f#4/8 a4/8 d5/8 f#5/8 a5/4 | a5/8 a5/8 c#6/8 d6/8 a5/2', { ch: 'p2', v: 0.07 }),
    mel('r/4 d3/4 d3/4 d3/4 | a2/4 a2/4 d3/2', { ch: 'tri', v: 0.42 }),
    drums(['hhhhK...K...K...', 'K.K.K.K.x.......'])
  ]) };
  S.anio5 = { bpm: 120, bars: 2, loop: false, duty: { p1: 0.25, p2: 0.125 }, ev: flat([
    mel('a3/32 c4/32 e4/32 a4/32 c5/32 e5/32 a5/32 c6/32 e5/8 a5/8 c6/8 e6/8 d6/4 | b5/8 c6/8 d6/8 e6/8 c#6/2', { ch: 'p1', v: 0.15 }),
    mel('r/4 c5/8 e5/8 a5/8 c6/8 a5/4 | g#5/8 a5/8 b5/8 g#5/8 a5/2', { ch: 'p2', v: 0.07 }),
    mel('r/4 a2/4 f2/4 g2/4 | e2/4 e2/4 a2/2', { ch: 'tri', v: 0.42 }),
    drums(['hhhhK...K...K...', 'KKSSKKSSx.......'])
  ]) };
  S.over = { bpm: 100, bars: 2, loop: false, duty: { p1: 0.5 }, ev: flat([
    mel('g5/8 f#5/8 f5/8 e5/8 d#5/4 r/8 c5/8 | g4/4 d#4/4 c4/2', { ch: 'p1', v: 0.15, vib: true }),
    mel('c3/2 g2/2 | g#2/2 c2/2', { ch: 'tri', v: 0.4 }),
    drums(['................', '........S.......'])
  ]) };
  S.record = { bpm: 120, bars: 3, loop: false, duty: { p1: 0.25, p2: 0.125 }, ev: flat([
    mel('c5/8 e5/8 g5/8 c6/8 e6/4 d6/8 e6/8 | g6/4. e6/8 c6/4 d6/4 | c6/2 r/2', { ch: 'p1', v: 0.15 }),
    arp('C C G G C -', 2, [0, 1, 2, 3, 4, 3, 2, 1], 0.25, { ch: 'p2', v: 0.04, tr: 36 }),
    mel('c3/4 c3/4 g2/4 c3/4 | e3/4 c3/4 g2/4 g2/4 | c3/2 r/2', { ch: 'tri', v: 0.42 }),
    drums(['K.h.S.h.K.h.S.h.', 'K.h.S.h.K.SSSSSS', 'x...............'])
  ]) };

  // 13 · Nivel 1 en Halloween: el mismo tema en Do menor, órgano y bajo caminante
  function toMinor(evs, keepB) {  // mi → mib, la → lab, si → sib (salvo sobre el acorde de Sol, donde el si natural da suspenso)
    return evs.map(function (e) {
      var pc = e.m % 12, bar = Math.floor(e.b / 4), m = e.m;
      if (pc === 4 || pc === 9 || (pc === 11 && keepB.indexOf(bar) < 0)) m -= 1;
      var c = {}; for (var k in e) c[k] = e[k]; c.m = m; return c;
    });
  }
  var HW_CH = 'Cm Cm Ab Ab Fm Fm G G Cm Cm Ab Ab Fm G Cm Cm Fm Fm G G Eb Eb Ab Ab Fm Fm G G Fm G Cm G';
  S.lvl0_halloween = { bpm: 120, bars: 16, loop: true, duty: { p1: 0.25, p2: 0.5 }, ev: flat([
    toMinor(mel(THEME, { ch: 'p1', v: 0.16, vib: true }), [3, 6, 9, 13, 14, 15]),
    arp(HW_CH, 2, [0, 2, 1, 2], 0.5, { ch: 'p2', v: 0.045, tr: 24 }),
    overChords(HW_CH, 2, [[0, 0, 0.9], [1, 7, 0.9]], { ch: 'tri', v: 0.4 }),
    mel('r/1 | r/1 | r/1 | r/1 | r/1 | r/1 | r/1 | c6/8 b5/8 a#5/8 a5/8 g#5/8 g5/8 f#5/8 g5/8 | r/1 | r/1 | r/1 | r/1 | r/1 | r/1 | r/1 | c6/8 b5/8 a#5/8 a5/8 g#5/8 g5/8 f#5/8 g5/8', { ch: 'p2', v: 0.05 }),
    drums(rep(['K...S...K...S...', 'K...S...K.K.S...', 'K...S...K...S...', 'K...S...K.t.t.tt'], 4))
  ]).filter(function (e) { return !(e.ch === 'p2' && e.v === 0.045 && (Math.floor(e.b / 4) === 7 || Math.floor(e.b / 4) === 15)); }) };

  // 14 · Nivel 1 en Navidad: el tema con campanitas, cascabeles y ritmo de cumbia
  S.lvl0_navidad = { bpm: 120, bars: 16, loop: true, duty: { p1: 0.25, p2: 0.125 }, ev: flat([
    mel(THEME, { ch: 'p1', v: 0.16, vib: true }),
    arp(THEME_CH, 2, [4, 5, 6, 5, 4, 5, 6, 7], 0.25, { ch: 'p2', v: 0.03, tr: 12 }),
    overChords(THEME_CH, 2, [[0, 0, 0.45], [0.5, 7, 0.22], [0.75, 7, 0.22], [1, 0, 0.45], [1.5, 7, 0.22], [1.75, 7, 0.22]], { ch: 'tri', v: 0.4 }),
    drums(rep(['K.hhj.hhK.hhj.hh', 'K.hhj.hhK.hhj.hh', 'K.hhj.hhK.hhj.hh', 'K.hhj.hhK.jjjjjj'], 4).map(function (b) { return b.replace(/h/g, 'g'); }))
  ]) };

  Object.keys(S).forEach(function (id) { S[id].ev.sort(function (x, y) { return x.b - y.b; }); });  // la consola las lee en orden

  /* ============================ CONSOLA ============================ */
  function Console(ac, out) {
    this.ac = ac; this.out = out; this.cur = null; this.waves = null; this.noise = null; this.timer = null;
  }
  Console.prototype.prepare = function () {
    if (this.waves) return;
    var ac = this.ac;
    function pulse(duty) {
      var N = 48, re = new Float32Array(N), im = new Float32Array(N);
      for (var n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
      return ac.createPeriodicWave(re, im);
    }
    function tri() {  // triángulo de 16 escalones, como el chip original
      var N = 48, S2 = 256, re = new Float32Array(N), im = new Float32Array(N), smp = [];
      for (var i = 0; i < S2; i++) { var ph = i / S2, t = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph; smp.push(Math.round(t * 7.5) / 7.5); }
      for (var n = 1; n < N; n++) { var a = 0, b = 0; for (var j = 0; j < S2; j++) { var w = 2 * Math.PI * n * j / S2; a += smp[j] * Math.cos(w); b += smp[j] * Math.sin(w); } re[n] = 2 * a / S2; im[n] = 2 * b / S2; }
      return ac.createPeriodicWave(re, im);
    }
    this.waves = { 0.125: pulse(0.125), 0.25: pulse(0.25), 0.5: pulse(0.5), tri: tri() };
    var sr = ac.sampleRate, buf = ac.createBuffer(1, sr, sr), d = buf.getChannelData(0), reg = 1, hold = 0, v = 1, step = Math.max(1, Math.round(sr / 22000));
    for (var i = 0; i < d.length; i++) {  // ruido con registro de 15 bits (el "shhh" típico)
      if (hold-- <= 0) { var bit = (reg ^ (reg >> 1)) & 1; reg = (reg >> 1) | (bit << 14); v = (reg & 1) ? 1 : -1; hold = step; }
      d[i] = v;
    }
    this.noise = buf;
  };
  // Toca una pieza. from = segundos desde donde seguir (los bucles retoman donde iban).
  Console.prototype.play = function (id, from) {
    this.stop();
    var song = SONGS[id]; if (!song) return;
    this.prepare();
    var ac = this.ac, beat = 60 / song.bpm, total = song.bars * 4 * beat, g = ac.createGain();
    g.gain.value = 1; g.connect(this.out);
    var off = song.loop ? ((from || 0) % total + total) % total : 0;
    var p = { id: id, song: song, beat: beat, total: total, gain: g, t0: ac.currentTime + 0.06 - off, i: 0, lap: 0 };
    while (p.i < song.ev.length && song.ev[p.i].b * beat < off - 1e-6) p.i++;
    if (p.i >= song.ev.length && song.loop) { p.i = 0; p.lap = 1; }
    this.cur = p;
    var self = this;
    this.tick();
    this.timer = setInterval(function () { self.tick(); }, 30);
  };
  Console.prototype.tick = function () {
    var p = this.cur; if (!p) return;
    var ac = this.ac, ahead = ac.currentTime + 0.2, ev = p.song.ev;
    while (true) {
      if (p.i >= ev.length) {
        if (!p.song.loop) { if (ac.currentTime > p.t0 + p.total + 0.5) this.stop(); return; }
        p.i = 0; p.lap++;
      }
      var e = ev[p.i], t = p.t0 + p.lap * p.total + e.b * p.beat;
      if (t > ahead) return;
      if (t >= ac.currentTime - 0.02) { if (e.ch === 'noise') this.drum(e, t, p); else this.tone(e, t, p); }
      p.i++;
    }
  };
  Console.prototype.position = function () { var p = this.cur; return p ? this.ac.currentTime - p.t0 : 0; };
  Console.prototype.stop = function () {
    var p = this.cur; this.cur = null;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (p) { var t = this.ac.currentTime; try { p.gain.gain.setTargetAtTime(0, t, 0.05); } catch (e) {} setTimeout(function () { try { p.gain.disconnect(); } catch (e) {} }, 600); }
  };
  Console.prototype.tone = function (e, t, p) {
    var ac = this.ac, o = ac.createOscillator(), g = ac.createGain(), dur = e.d * p.beat, f = hz(e.m);
    o.setPeriodicWave(e.ch === 'tri' ? this.waves.tri : this.waves[(p.song.duty && p.song.duty[e.ch]) || 0.25]);
    o.frequency.setValueAtTime(f, t);
    if (e.vib && dur >= 0.45) {  // vibrato suave en notas largas
      var lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + 0.3);
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
    }
    var gate = Math.max(0.03, dur * (e.gate || (e.ch === 'tri' ? 1 : 0.88))), peak = e.v, sus = e.ch === 'tri' ? peak : peak * 0.62;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.004);
    if (e.ch !== 'tri') g.gain.exponentialRampToValueAtTime(sus, t + Math.min(gate * 0.8, 0.25));
    g.gain.setValueAtTime(sus, t + gate - 0.012); g.gain.linearRampToValueAtTime(0, t + gate);
    o.connect(g); g.connect(p.gain); o.start(t); o.stop(t + gate + 0.02);
  };
  Console.prototype.drum = function (e, t, p) {
    var ac = this.ac, g = ac.createGain();
    g.connect(p.gain);
    if (e.k === 'kick' || e.k === 'tom') {  // golpe grave: triángulo que cae de tono
      var o = ac.createOscillator(), hi = e.k === 'tom';
      o.setPeriodicWave(this.waves.tri); o.frequency.setValueAtTime(hi ? 260 : 150, t); o.frequency.exponentialRampToValueAtTime(hi ? 110 : 48, t + 0.12);
      g.gain.setValueAtTime(hi ? 0.4 : 0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g); o.start(t); o.stop(t + 0.18); return;
    }
    var spec = { snare: [1200, 0.14, 0.3], hat: [7000, 0.035, e.soft ? 0.05 : 0.09], ohat: [6000, 0.18, 0.08], crash: [3500, 0.9, 0.22],
      rim: [2500, 0.02, 0.12], guiro: [3000, 0.09, e.soft ? 0.04 : 0.07], jingle: [8500, 0.12, 0.12] }[e.k] || [5000, 0.05, 0.08];
    var s = ac.createBufferSource(), fl = ac.createBiquadFilter();
    s.buffer = this.noise; fl.type = 'highpass'; fl.frequency.value = spec[0];
    g.gain.setValueAtTime(spec[2], t);
    if (e.k === 'jingle') for (var k = 1; k < 6; k++) g.gain.setValueAtTime(spec[2] * (k % 2 ? 0.35 : 1) * (1 - k / 7), t + k * 0.018);
    g.gain.exponentialRampToValueAtTime(0.001, t + spec[1]);
    s.connect(fl); fl.connect(g); s.start(t, (e.b * 0.37) % 0.5); s.stop(t + spec[1] + 0.02);
  };

  var SONGS = S;
  root.ChipMusic = { songs: S, Console: Console, midi: midi, len: len };
})(typeof globalThis !== 'undefined' ? globalThis : window);
