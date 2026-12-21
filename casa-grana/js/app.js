import { REDS, PIECES, SALONS } from './data.js';
import { portrait, SKINS } from './portrait.js';
import { createMirror } from './mirror.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const usd = n => 'US$ ' + n.toLocaleString('es-MX'), css = (k, v) => document.documentElement.style.setProperty(k, v);
const chan = (h, i) => parseInt(h.slice(i, i + 2), 16);
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(chan(a, i) * (1 - t) + chan(b, i) * t).toString(16).padStart(2, '0')).join('');
let red = 3, finish = 'brillo', off = false, live = 'retrato', light = 'dia', obj = null;
const extra = { ojos: true, rubor: true };
const press = (box, v) => $$(`${box} button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));

/* ---------- El color elegido viste toda la casa ---------- */
$$('.reds').forEach(r => {
  r.innerHTML = REDS.map(([n, c], i) => `<button data-v="${i}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join('');
  r.onclick = e => { if (e.target.dataset.v) setRed(+e.target.dataset.v); };
});
function setRed(i) {
  red = i;
  const [n, c, t] = REDS[i];
  css('--r', c); css('--g', mix(c, '#1a0208', .52)); css('--d', mix(c, '#100105', .82));
  $('#now-name').textContent = $('#try-name').textContent = n; $('#now-text').textContent = t;
  press('.reds', i); obj?.shade(c); draw();
}

/* ---------- Probador ---------- */
$('#portrait').innerHTML = portrait();
const box = $('#mirror'), status = $('#status'), canvas = $('#canvas');
let skin = 0;
const look = () => {
  const c = REDS[red][1], on = !off;
  return {
    labios: { c, i: .92, on, f: finish }, rubor: { c, i: .38, on: on && extra.rubor }, luz: { c: '#ffe9dc', i: .5, on: on && extra.rubor },
    sombra: { c: mix(c, '#3a1a14', .5), i: .45, on: on && extra.ojos }, delineado: { c: '#150407', i: 1, on: on && extra.ojos, d: 'gato' },
  };
};
const mirror = createMirror(canvas, {
  getLook: look,
  onFace(ok) {
    if (live === 'retrato') return;
    status.textContent = ok ? '' : live === 'foto' ? 'No encontramos una cara en esta foto. Prueba con otra de frente.' : 'Ponte de frente y con buena luz.';
  },
});
function draw() {
  const p = $('#portrait'), [, sk, sh] = SKINS[skin], c = REDS[red][1], bare = mix(sh, '#a8505a', .4);
  p.style.setProperty('--sk', sk); p.style.setProperty('--sh', sh);
  p.style.setProperty('--lip', off ? bare : finish === 'tinte' ? mix(bare, c, .6) : c);
  p.querySelector('.gloss').style.opacity = off || finish !== 'brillo' ? 0 : .8;
  if (live !== 'retrato' && !mirror.live) mirror.render();
}
const opts = (id, list, fn) => {
  $(id).innerHTML = list.map(([v, n]) => `<button data-v="${v}">${n}</button>`).join('');
  $(id).onclick = e => { const b = e.target.closest('button'); if (b) fn(b.dataset.v); };
};
const setFinish = v => { finish = v; press('#finish', v); draw(); };
const setLight = v => { light = v; $('#light').className = v; press('#lights', v); };
const setSkin = v => { skin = +v; press('#skins', v); draw(); };
const showExtra = () => { $$('#extras button').forEach(b => b.setAttribute('aria-pressed', extra[b.dataset.v])); draw(); };
opts('#finish', [['mate', 'Mate'], ['brillo', 'Laca'], ['tinte', 'Velo']], setFinish);
opts('#lights', [['dia', 'De día'], ['velas', 'Con velas'], ['noche', 'De noche']], setLight);
opts('#extras', [['ojos', 'Ojos'], ['rubor', 'Rubor']], v => { extra[v] = !extra[v]; showExtra(); });
opts('#skins', SKINS.map(([n, c], i) => [i, `<i style="--c:${c}" title="${n}" role="img" aria-label="${n}"></i>`]), setSkin);

const H = $('#hold'), hold = v => { off = v; draw(); };
H.onpointerdown = e => { H.setPointerCapture(e.pointerId); hold(true); };
H.onpointerup = H.onpointercancel = H.onblur = H.onkeyup = () => hold(false);
H.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(true); } };
H.oncontextmenu = e => e.preventDefault();

const ERRORS = {
  NotAllowedError: 'La cámara no tiene permiso. Actívala en el navegador o usa una foto.',
  NotFoundError: 'No encontramos una cámara. Puedes usar una foto.',
  NoCamera: 'Este navegador no permite la cámara aquí. Puedes usar una foto.',
  NotReadableError: 'Otra aplicación está usando la cámara.',
  EncodingError: 'No pudimos abrir esa imagen. Prueba con un JPG o PNG.',
};
let turn = 0;
async function go(m, file) {
  const mine = ++turn, self = m !== 'retrato';
  mirror.stop(); live = m; box.classList.remove('on'); status.textContent = '';
  $('#back').hidden = $('#save').hidden = $('#extras-set').hidden = !self;
  $('#skins-set').hidden = self; $('#cam').hidden = m === 'camara'; draw();
  if (!self) return;
  status.textContent = 'Preparando el espejo. La primera vez tarda un poco más.';
  try {
    const ok = m === 'camara' ? await mirror.camera() : await mirror.photo(file);
    if (mine !== turn || !ok) return;
    box.classList.add('on');
    if (m === 'camara') status.textContent = 'Ponte de frente y con buena luz.';
  } catch (e) {
    if (mine !== turn) return;
    console.error(e); go('retrato');
    status.textContent = ERRORS[e.name] || 'No se pudo cargar el espejo. Revisa tu conexión.';
  }
}
$('#cam').onclick = () => go('camara'); $('#back').onclick = () => go('retrato'); $('#up').onclick = () => $('#file').click();
$('#file').onchange = e => { const f = e.target.files[0]; if (f) go('foto', f); e.target.value = ''; };
const LIGHTS = { velas: [.42, .58, '#ffd9a0', '#d98a45', '#4a1c0c'], noche: [.6, .3, '#c6d0f2', '#7080b8', '#1c2140'] };
$('#save').onclick = () => {
  if (!box.classList.contains('on')) return;
  mirror.render();
  const c = document.createElement('canvas'), w = c.width = canvas.width, h = c.height = canvas.height, x = c.getContext('2d'), L = LIGHTS[light];
  x.drawImage(canvas, 0, 0);
  if (L) {
    const g = x.createRadialGradient(w * L[0], h * L[1], 0, w * L[0], h * L[1], Math.hypot(w, h) * .6);
    g.addColorStop(0, L[2]); g.addColorStop(.48, L[3]); g.addColorStop(1, L[4]);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  c.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'casa-grana.jpg'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/jpeg', .93);
};

/* ---------- Piezas y solicitud ---------- */
const chosen = new Map(); // id de la pieza y su detalle
$('#list').innerHTML = PIECES.map(p => `<article class="piece"><div class="pic"><img src="img/${p.id}.webp" alt="${p.name}, ${p.what.toLowerCase()}" width="1100" height="1100" loading="lazy"></div><div class="txt"><h3>${p.name}</h3><p class="what">${p.what}</p><p>${p.text}</p><div class="foot"><span class="price">${usd(p.price)}</span><button class="btn" data-p="${p.id}"></button></div></div></article>`).join('');
$('#list').onclick = e => {
  const id = e.target.dataset.p; if (!id) return;
  if (chosen.has(id)) chosen.delete(id); else chosen.set(id, id === 'barra' ? `en ${REDS[red][0]}` : '');
  request();
};
function request() {
  $$('#list [data-p]').forEach(b => {
    const on = chosen.has(b.dataset.p); b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'Reservada en tu solicitud' : 'Reservar para mi cita';
  });
  $('#count').textContent = chosen.size ? `(${chosen.size})` : '';
  const rows = PIECES.filter(p => chosen.has(p.id)), el = (t, x) => { const n = document.createElement(t); n.textContent = x; return n; };
  $('#picked').replaceChildren(...rows.map(p => {
    const d = el('div', ''), b = el('button', 'Quitar');
    d.className = 'line'; b.type = 'button'; b.setAttribute('aria-label', `Quitar ${p.name}`);
    b.onclick = () => { chosen.delete(p.id); request(); };
    d.append(el('span', `${p.name} ${chosen.get(p.id)}`), el('span', usd(p.price)), b); return d;
  }));
  const s = el('p', rows.length ? `En total, ${usd(rows.reduce((a, p) => a + p.price, 0))}` : 'Todavía no has reservado piezas. También puedes venir solo a conocer la casa.');
  if (rows.length) s.className = 'line sum';
  $('#picked').append(s);
}

/* ---------- Grabado ---------- */
const FONTS = [['Italiana', 'Romana'], ['"Pinyon Script"', 'Inglesa'], ['"Hanken Grotesk"', 'Lineal']];
let font = 1;
const initials = () => $('#ini').value.replace(/[^\p{L}&.]/gu, '').toUpperCase();
const cut = () => { press('#fonts', font); obj?.engrave(initials(), FONTS[font][0]); };
opts('#fonts', FONTS.map((f, i) => [i, f[1]]), v => { font = +v; cut(); });
$('#ini').oninput = e => { const t = initials(); if (e.target.value.toUpperCase() !== t) e.target.value = t; cut(); };
$('#take').onclick = () => {
  const t = initials();
  chosen.set('barra', `en ${REDS[red][0]}${t ? `, grabada «${t}» en letra ${FONTS[font][1].toLowerCase()}` : ''}`);
  request(); $('#solicitud').scrollIntoView();
};

/* ---------- Salones y cita ---------- */
$('#salon-list').innerHTML = SALONS.map(s => `<div><h3>${s.city}</h3><p>${s.text}</p><p><b>${s.where}</b></p></div>`).join('');
$('#where').innerHTML = SALONS.map(s => `<option value="${s.id}">${s.city}</option>`).join('');
const p2 = n => String(n).padStart(2, '0'), d0 = new Date();
d0.setDate(d0.getDate() + 3); $('#date').min = $('#date').value = `${d0.getFullYear()}-${p2(d0.getMonth() + 1)}-${p2(d0.getDate())}`;
$('#form').onsubmit = e => {
  e.preventDefault();
  const n = $('#name').value.trim(); if (!n) return $('#name').focus();
  const s = SALONS.find(x => x.id === $('#where').value), c = document.createElement('div'); c.className = 'card';
  const add = (t, x) => { const el = document.createElement(t); el.textContent = x; c.append(el); };
  const day = new Date($('#date').value + 'T12:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  add('h3', `Hasta pronto, ${n}`); add('p', `${day}, ${$('#time').value.toLowerCase()}`); add('p', `${s.where}, ${s.city}`);
  add('p', chosen.size ? `Tendremos listo: ${PIECES.filter(p => chosen.has(p.id)).map(p => p.name).join(', ')}.` : 'Te enseñaremos la casa.');
  $('#done').replaceChildren(c);
};

setFinish(finish); setLight(light); setSkin(0); showExtra(); request(); setRed(red); cut();

/* ---------- 3D: sin WebGL se queda la imagen fija ---------- */
import('./object.js').then(({ createObject }) => {
  obj = createObject(REDS[red][1]);
  const a = $('#stage3d'), b = $('#stageE');
  obj.move(a, 'portada'); cut();
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) obj.move(x.target, x.target === a ? 'portada' : 'grabado'); }), { rootMargin: '10%' });
  io.observe(a); io.observe(b);
}).catch(e => console.warn('Sin vista 3D', e));
