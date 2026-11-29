const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const env={};vm.createContext(env);
// Cargar ya revisa que cada compás de cada partitura sume 4 tiempos (si no, lanza un error).
vm.runInContext(fs.readFileSync(__dirname+'/../src/chip-music.js','utf8'),env);
const S=env.ChipMusic.songs,tpl=fs.readFileSync(__dirname+'/../src/game_template.html','utf8');
// Cada momento del juego (MUS en game_template.html) apunta a una pieza que existe.
const mus=tpl.slice(tpl.indexOf('var MUS = {'),tpl.indexOf('};',tpl.indexOf('var MUS = {')));
const ids=[...mus.matchAll(/"([a-z0-9_]+)"/g)].map(m=>m[1]);
assert(ids.length>=20);for(const id of ids)assert(S[id],'Falta la pieza '+id);
for(const [id,s] of Object.entries(S)){
  assert(s.bpm>=60&&s.bpm<=200,id);assert(Number.isInteger(s.bars)&&s.bars>0,id);
  for(let i=1;i<s.ev.length;i++)assert(s.ev[i].b>=s.ev[i-1].b,'Notas desordenadas en '+id);
  for(const e of s.ev){
    assert(e.b>=0&&e.b<s.bars*4,'Nota fuera de la pieza '+id);
    assert(['p1','p2','tri','noise'].includes(e.ch),id);
    if(e.ch!=='noise'){assert(e.m>=28&&e.m<=108,'Nota fuera de rango en '+id);assert(e.v>0&&e.v<=0.45,id);}
  }
}
// Las pistas de fondo se repiten; fanfarrias e intro suenan una vez.
for(const id of ['menu','lvl0','lvl1','lvl2','hurry0','hurry1','hurry2','chase','lvl0_halloween','lvl0_navidad'])assert(S[id].loop,id);
for(const id of ['intro0','intro1','intro2','intro3','dia','anio1','anio5','over','record','love'])assert(!S[id].loop,id);
// "¡Apúrate!" va en el mismo tempo de su nivel, para que el cambio no se sienta brusco.
assert.equal(S.hurry0.bpm,S.lvl0.bpm);assert.equal(S.hurry1.bpm,S.lvl1.bpm);assert.equal(S.hurry2.bpm,S.lvl2.bpm);
// Las fanfarrias caben en el cartel (4 s) y la romántica en el enamoramiento (LOVE_TIME).
const love=+/LOVE_TIME = ([\d.]+)/.exec(tpl)[1];
for(const id of ['dia','anio1','anio5'])assert(S[id].bars*4*60/S[id].bpm<=4.01,id);
assert(S.love.bars*4*60/S.love.bpm<=love+0.5);
assert(!/musica\/web/.test(tpl),'El juego ya no debe pedir MP3');
console.log('Passed: '+Object.keys(S).length+' piezas, compases completos, notas en orden y en rango, momentos del juego cubiertos, bucles y duraciones.');
