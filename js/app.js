import { CATS, FINISHES, LINES, MODELS, FRUITS, PRODUCTS, LOOKS, SERVICES, STORES } from './data.js';
import { face, wear, slice, pack, hex, toRgb } from './art.js';
import { createMirror } from './mirror.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clone = o => JSON.parse(JSON.stringify(o)), money = n => n ? `US$ ${n}` : 'Gratis';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('pulpa-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pulpa-' + k, JSON.stringify(v)); } catch { /* modo privado */ } },
};
const isHex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const cat = id => CATS.find(c => c.id === id), prod = id => PRODUCTS.find(p => p.id === id);
let toastT;
const toast = t => { $('#toast').textContent = t; clearTimeout(toastT); toastT = setTimeout(() => { $('#toast').textContent = ''; }, 2600); };

/* ---------- Look: estado, enlace y deshacer ---------- */
const KEYS = CATS.map(c => c.id);
const clean = raw => { // un enlace compartido es texto ajeno: se valida campo a campo
  const out = clone(LOOKS[0].look);
  for (const k of KEYS) {
    const v = raw?.[k]; if (!v) continue;
    if (isHex(v.c)) out[k].c = v.c;
    if (Number.isFinite(v.i)) out[k].i = Math.min(1, Math.max(.1, v.i));
    out[k].on = !!v.on;
    if (k === 'labios' && FINISHES.some(f => f[0] === v.f)) out[k].f = v.f;
    if (k === 'delineado' && LINES.some(f => f[0] === v.d)) out[k].d = v.d;
  }
  return out;
};
const fromHash = () => {
  const m = location.hash.match(/^#look=(.+)/); if (!m) return null;
  try { return clean(JSON.parse(decodeURIComponent(m[1]))); } catch { return null; }
};
let look = fromHash() || clean(store.get('look', LOOKS[0].look)), past = [], tab = 'labios', compare = false, modeNow = 'modelo';
let model = clone(MODELS.find(m => m.id === store.get('model', 'lia')) || MODELS[0]), svg;
const remember = () => { past.push(clone(look)); if (past.length > 40) past.shift(); };

const stage = $('#stage'), split = $('#split'), canvas = $('#canvas'), status = $('#status');
const mirror = createMirror(canvas, {
  getLook: () => look,
  getSplit() {
    if (!compare) return null;
    const { width: w, height: h } = stage.getBoundingClientRect(), k = Math.max(w / canvas.width, h / canvas.height);
    return ((split.value / 100 * w) - (w - canvas.width * k) / 2) / k / canvas.width;
  },
  onFace(ok) {
    if (modeNow === 'modelo') return;
    status.textContent = ok ? '' : modeNow === 'foto' ? 'No encontramos una cara en esta foto. Prueba con otra de frente.' : 'Ponte de frente y con buena luz.';
  },
});

function cutModel() {
  const r = svg.querySelector('.cut'), m = svg.getScreenCTM(); if (!m) return;
  const x = compare ? (stage.getBoundingClientRect().left + stage.clientWidth * split.value / 100 - m.e) / m.a : 0;
  r.setAttribute('x', x); r.setAttribute('width', Math.max(0, 600 - x));
}
function bagLines() {
  return KEYS.filter(k => look[k].on).map(k => {
    const c = look[k].c, known = cat(k).shades.find(s => s[1] === c);
    return known ? { id: cat(k).product, c, name: known[0] } : { id: k === 'labios' ? 'medida' : cat(k).product, c, name: 'Tu mezcla' };
  });
}
function paint() {
  wear(svg, look); cutModel();
  if (modeNow !== 'modelo' && !mirror.live) mirror.render();
  const lines = bagLines();
  $('#add-look').textContent = lines.length ? `Añadir este look a la bolsa, ${money(lines.reduce((s, l) => s + prod(l.id).price, 0))}` : 'Elige un tono para empezar';
  $('#add-look').disabled = !lines.length; $('#undo').disabled = !past.length;
  store.set('look', look);
}
function drawModel() {
  $('#model').innerHTML = face(model); svg = $('#model svg');
  $$('#models button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === model.id));
  store.set('model', model.id); paint();
}
function panel() {
  const c = cat(tab), s = look[tab], onModel = modeNow === 'modelo';
  $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === tab));
  const isOn = col => tab === 'base' && onModel ? col === model.skin : s.on && col === s.c;
  const custom = tab !== 'base' && s.on && !c.shades.some(x => x[1] === s.c) ? [['Tu mezcla', s.c]] : [];
  $('#shades').innerHTML = [...custom, ...c.shades].map(([n, col]) => `<button data-c="${col}" aria-pressed="${isOn(col)}"><i style="--c:${col}"></i>${n}</button>`).join('');
  const seg = (list, key) => `<div class="seg" role="group">${list.map(([id, n]) => `<button class="btn" data-${key}="${id}" aria-pressed="${s[key] === id}">${n}</button>`).join('')}</div>`;
  const extra = tab === 'labios' ? seg(FINISHES, 'f') : tab === 'delineado' ? seg(LINES, 'd') : tab === 'base' ? '<button class="btn" id="read">Leer mi tono</button>' : '';
  $('#options').innerHTML = tab === 'base' && onModel
    ? '<span>En la modelo, la base cambia su tono de piel. Con cámara o foto te decimos cuál es el tuyo.</span>'
    : `${extra}<label for="amount">Intensidad<input id="amount" type="range" min="10" max="100" value="${Math.round(s.i * 100)}"></label>`;
}
const refresh = () => { panel(); paint(); };
function setShade(k, c) {
  if (k === 'base' && modeNow === 'modelo') { model.skin = c; drawModel(); panel(); return; }
  remember(); const s = look[k];
  if (s.on && s.c === c) s.on = false; else { s.c = c; s.on = true; }
  refresh();
}
const goMirror = () => $('#espejo').scrollIntoView();

$('#halo').innerHTML = slice(FRUITS[0]);
$('#tabs').innerHTML = CATS.map(c => `<button data-id="${c.id}">${c.name}</button>`).join('');
$('#models').innerHTML = MODELS.map(m => `<button data-id="${m.id}"><span>${face(m)}</span>${m.name}</button>`).join('');
$$('#models svg').forEach(s => { s.setAttribute('aria-hidden', 'true'); wear(s, LOOKS[1].look); });

$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.id; panel(); } };
$('#shades').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const c = b.dataset.c; setShade(tab, c); $(`#shades [data-c="${c}"]`)?.focus({ preventScroll: true });
};
$('#options').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'read') return readSkin();
  const key = b.dataset.f ? 'f' : 'd', val = b.dataset[key];
  remember(); look[tab][key] = val; look[tab].on = true; refresh();
  $(`#options [data-${key}="${val}"]`).focus({ preventScroll: true });
};
$('#options').addEventListener('pointerdown', e => { if (e.target.id === 'amount') remember(); });
$('#options').oninput = e => { if (e.target.id === 'amount') { look[tab].i = e.target.value / 100; paint(); } };
$('#models').onclick = e => { const b = e.target.closest('button'); if (b) { model = clone(MODELS.find(m => m.id === b.dataset.id)); drawModel(); panel(); } };
split.oninput = () => { cutModel(); if (!mirror.live) mirror.render(); };
$('#compare').onclick = e => {
  compare = !compare; e.target.setAttribute('aria-pressed', compare);
  split.hidden = !compare; $$('.tag').forEach(t => { t.hidden = !compare; }); paint();
};
$('#undo').onclick = () => { if (past.length) { look = past.pop(); refresh(); } };
$('#clear').onclick = () => { remember(); KEYS.forEach(k => { look[k].on = false; }); refresh(); };
$('#random').onclick = () => {
  remember();
  const any = a => a[Math.floor(Math.random() * a.length)], odds = { labios: 1, rubor: .9, sombra: .8, delineado: .7, luz: .6, pepitas: .35 };
  for (const k in odds) { look[k].c = any(cat(k).shades)[1]; look[k].on = Math.random() < odds[k]; }
  look.labios.f = any(FINISHES)[0]; look.delineado.d = any(LINES)[0]; refresh();
};
$('#share').onclick = async () => {
  const u = location.href.split('#')[0] + '#look=' + encodeURIComponent(JSON.stringify(look));
  try { await navigator.clipboard.writeText(u); toast('Enlace copiado'); } catch { prompt('Copia este enlace:', u); }
};
function readSkin() {
  const s = mirror.skin(); if (!s) return toast('Primero necesitamos ver tu cara');
  const gap = x => { const r = toRgb(x[1]); return Math.hypot((r[0] - s[0]) * .9, (r[1] - s[1]) * 1.2, (r[2] - s[2]) * .8); };
  const best = [...cat('base').shades].sort((a, b) => gap(a) - gap(b))[0];
  remember(); look.base.c = best[1]; look.base.on = true; refresh(); toast(`Tu tono más cercano es ${best[0]}`);
}
const download = (blob, name) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
$('#save').onclick = async () => {
  if (modeNow !== 'modelo') {
    if (!stage.classList.contains('on')) return;
    mirror.render(); canvas.toBlob(b => download(b, 'mi-look-pulpa.jpg'), 'image/jpeg', .93); return;
  }
  const s = svg.cloneNode(true); s.setAttribute('width', 900); s.setAttribute('height', 1050);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await img.decode();
  const c = document.createElement('canvas'); c.width = 900; c.height = 1050;
  const x = c.getContext('2d'); x.fillStyle = '#ffce2b'; x.fillRect(0, 0, 900, 1050); x.drawImage(img, 0, 0);
  c.toBlob(b => download(b, 'look-pulpa.png'));
};

/* ---------- Modelo, cámara o foto ---------- */
const ERRORS = {
  NotAllowedError: 'No tenemos permiso para usar la cámara. Actívalo en el navegador o sube una foto.',
  NotFoundError: 'No encontramos una cámara. Puedes subir una foto.',
  NoCamera: 'Este navegador no permite usar la cámara aquí. Puedes subir una foto.',
  NotReadableError: 'Otra app está usando la cámara. Ciérrala e inténtalo de nuevo.',
  EncodingError: 'No pudimos abrir esa imagen. Prueba con un JPG o PNG.',
};
let asked = 0;
async function setMode(m, file) {
  const mine = ++asked;
  mirror.stop(); modeNow = m; stage.classList.remove('on'); status.textContent = '';
  $$('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  $('#models').hidden = m !== 'modelo'; $('#privacy').hidden = m === 'modelo'; refresh();
  if (m === 'modelo') return;
  status.textContent = 'Preparando el espejo. La primera vez tarda un poco más.';
  try {
    const ok = m === 'camara' ? await mirror.camera() : await mirror.photo(file);
    if (mine !== asked || !ok) return;
    stage.classList.add('on');
    if (m === 'camara') status.textContent = 'Ponte de frente y con buena luz.'; else mirror.render();
  } catch (e) {
    if (mine !== asked) return;
    console.error(e); setMode('modelo');
    status.textContent = ERRORS[e.name] || 'No se pudo cargar el espejo. Revisa tu conexión e inténtalo de nuevo.';
  }
}
$('.modes').onclick = e => { const m = e.target.closest('button')?.dataset.mode; if (m === 'foto') $('#file').click(); else if (m) setMode(m); };
$('#file').onchange = e => { const f = e.target.files[0]; if (f) setMode('foto', f); e.target.value = ''; };
addEventListener('pointermove', e => { // la modelo sigue el cursor con la mirada
  if (modeNow !== 'modelo') return;
  const r = stage.getBoundingClientRect(); if (r.bottom < 0) return;
  svg.style.setProperty('--gx', Math.max(-7, Math.min(7, (e.clientX - r.left - r.width / 2) / 70)).toFixed(1));
  svg.style.setProperty('--gy', Math.max(-3, Math.min(5, (e.clientY - r.top - r.height * .45) / 80)).toFixed(1));
}, { passive: true });

/* ---------- Licuadora ---------- */
let pour = ['pitaya', 'pitaya', 'maracuya'], mixed = null, timer;
const fruit = id => FRUITS.find(f => f.id === id);
$('#fruits').innerHTML = FRUITS.map(f => `<button data-id="${f.id}">${slice(f)}${f.name}</button>`).join('');
$('#mini').innerHTML = face(MODELS[3]);
function jar(solid) {
  const h = 42, n = pour.length;
  $('#liquid').innerHTML = pour.map((id, i) => `<rect x="50" y="${292 - h * (i + 1)}" width="200" height="${h + 1}" fill="${solid || fruit(id).c}"/>`).join('')
    + (n ? `<path d="M50 ${293 - h * n}q25 -14 50 0t50 0t50 0t50 0v8H50Z" fill="${solid || fruit(pour[n - 1]).c}"/>` : '');
  $('#blend').disabled = !n || !!solid; $('#empty').disabled = !n;
}
function blend() {
  // Media geométrica por canal: se comporta como pigmento, no como luz.
  const n = pour.length, acc = [0, 0, 0], count = k => pour.filter(x => x === k).length;
  pour.forEach(id => toRgb(fruit(id).c).forEach((v, i) => { acc[i] += Math.log(v + 8); }));
  const c = hex(acc.map(v => Math.exp(v / n) - 8)), kinds = [...new Set(pour)].sort((a, b) => count(b) - count(a));
  const name = kinds.length === 1 ? fruit(kinds[0]).name : fruit(kinds[0]).a + fruit(kinds[1]).z;
  mixed = { c, name };
  jar(c); $('#mix-name').textContent = name;
  $('#mix-info').textContent = `Lleva ${kinds.map(k => `${count(k)} de ${fruit(k).name.toLowerCase()}`).join(', ')}. Color ${c}.`;
  const l = clone(LOOKS[1].look); l.labios = { c, i: .95, on: true, f: 'brillo' }; l.rubor = { c, i: .4, on: true }; wear($('#mini svg'), l);
  picked.medida = c; drawGrid();
}
const still = () => { clearTimeout(timer); $('.jar').classList.remove('on'); };
$('#fruits').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; still();
  if (pour.length === 5) { jar(); return toast('La licuadora está llena. Licúa o vacíala.'); }
  pour.push(b.dataset.id); jar();
};
$('#blend').onclick = () => { still(); $('.jar').classList.add('on'); $('#blend').disabled = true; timer = setTimeout(() => { still(); blend(); }, 900); };
$('#empty').onclick = () => { still(); pour = []; jar(); };
$('#result').onclick = e => {
  const k = e.target.dataset?.wear; if (!k) return;
  remember(); look[k].c = mixed.c; look[k].on = true; tab = k; refresh(); goMirror();
};
$('#mix-buy').onclick = () => add('medida', mixed.c, mixed.name);

/* ---------- Productos ---------- */
const first = { piel: 5, cascara: 4, pepitas: 1 };
const picked = Object.fromEntries(PRODUCTS.map(p => [p.id, cat(p.cat).shades[first[p.id] || 0][1]]));
const shadeName = (p, c) => p.blend ? mixed.name : cat(p.cat).shades.find(s => s[1] === c)[0];
function drawGrid() {
  $('#grid').innerHTML = PRODUCTS.map(p => {
    const c = picked[p.id], shades = cat(p.cat).shades.filter((_, i) => p.id !== 'piel' || i % 2);
    const dots = shades.map(([n, col]) => `<button data-c="${col}" aria-label="${n}" title="${n}" aria-pressed="${c === col}"><i style="--c:${col}"></i></button>`).join('');
    return `<article data-id="${p.id}" style="background:${p.bg};--c:${c}">
    <button class="packbtn" data-try aria-label="Probar ${p.name} en el espejo">${pack(p.id)}</button><h3>${p.name}</h3><p><strong>${p.what}</strong></p><p>${p.text}</p>
    ${p.blend ? '<p><a href="#licuadora">Cambiar la mezcla</a></p>' : `<div class="dots" role="group" aria-label="Tonos de ${p.name}">${dots}</div>`}
    <div class="buy"><b>${money(p.price)}</b><button class="btn" data-add aria-label="Añadir ${p.name} a la bolsa">Añadir</button></div></article>`;
  }).join('');
}
$('#grid').onclick = e => {
  const a = e.target.closest('article'), b = e.target.closest('button'); if (!b) return;
  const p = prod(a.dataset.id), c = picked[p.id];
  if (b.dataset.c) { picked[p.id] = b.dataset.c; drawGrid(); $(`article[data-id=${p.id}] [data-c="${b.dataset.c}"]`).focus({ preventScroll: true }); return; }
  if ('add' in b.dataset) return add(p.id, c, shadeName(p, c));
  tab = p.cat;
  if (tab === 'base' && modeNow === 'modelo') { model.skin = c; drawModel(); } else { remember(); look[tab].c = c; look[tab].on = true; }
  refresh(); goMirror();
};

/* ---------- Looks ---------- */
const LB = ['#ff8a8f', '#ffce2b', '#a9d9c0', '#ffe3cf', '#ff9a62'];
$('#look-list').innerHTML = LOOKS.map((l, i) => `<article><div class="pic" style="background:${LB[i]}">${face(MODELS.find(m => m.id === l.model), `${l.name}: ${l.note}`)}</div><h3>${l.name}</h3><p>${l.note}</p><button class="btn" data-i="${i}">Ponerme este look</button></article>`).join('');
$$('#look-list svg').forEach((s, i) => wear(s, LOOKS[i].look));
$('#look-list').onclick = e => {
  const i = e.target.dataset?.i; if (i == null) return;
  remember(); const base = look.base; look = clone(LOOKS[i].look); look.base = base;
  if (modeNow === 'modelo') { model = clone(MODELS.find(m => m.id === LOOKS[i].model)); drawModel(); }
  refresh(); goMirror();
};

/* ---------- Bolsa ---------- */
let bag = store.get('bag', []); if (!Array.isArray(bag)) bag = [];
bag = bag.filter(l => l && prod(l.id) && isHex(l.c) && Number.isInteger(l.n) && l.n > 0);
function push(id, c, name) { const l = bag.find(x => x.id === id && x.c === c); if (l) l.n++; else bag.push({ id, c, name, n: 1 }); }
function drawBag() {
  store.set('bag', bag); $('#bag-n').textContent = bag.reduce((s, l) => s + l.n, 0);
  $('#bag-items').innerHTML = bag.map((l, i) => {
    const p = prod(l.id);
    return `<div class="item" style="--c:${l.c}">${pack(p.id)}<p><strong>${p.name}</strong><br><span class="nm"></span><br>${money(p.price * l.n)}</p><div class="qty"><button data-i="${i}" data-d="-1" aria-label="Quitar uno">−</button><span>${l.n}</span><button data-i="${i}" data-d="1" aria-label="Añadir uno">+</button></div></div>`;
  }).join('') || '<p>Todavía no hay nada. Pruébate un tono en el espejo y añádelo desde ahí.</p>';
  $$('#bag-items .nm').forEach((s, i) => { s.textContent = bag[i].name; });
  $('#bag-foot').hidden = !bag.length; $('#bag-total').textContent = money(bag.reduce((s, l) => s + l.n * prod(l.id).price, 0));
}
const openBag = () => { $('#pay-note').textContent = 'Tienda de demostración: no se cobra nada.'; $('#bag').showModal(); };
function add(id, c, name) { push(id, c, name); drawBag(); toast('Añadido a tu bolsa'); }
$('#add-look').onclick = () => { bagLines().forEach(l => push(l.id, l.c, l.name)); drawBag(); openBag(); };
$('#bag-items').onclick = e => { const { i, d } = e.target.dataset; if (d == null) return; bag[i].n += +d; if (bag[i].n < 1) bag.splice(i, 1); drawBag(); };
$('#bag-open').onclick = openBag;
$('#bag-close').onclick = () => $('#bag').close();
$('#bag').onclick = e => { if (e.target === $('#bag') && e.clientX && e.clientX < $('#bag').getBoundingClientRect().left) $('#bag').close(); };
$('#pay').onclick = () => { $('#pay-note').textContent = 'Hasta aquí llega la demostración. No se hizo ningún pedido ni cobro.'; };

/* ---------- Citas ---------- */
$('#services').innerHTML = SERVICES.map(s => `<div class="service"><h3>${s.name}</h3><b>${money(s.price)}</b><p>${s.text}</p><small>${s.min} min</small></div>`).join('');
$('#b-service').innerHTML = SERVICES.map(s => `<option value="${s.id}">${s.name}, ${money(s.price)}</option>`).join('');
$('#b-store').innerHTML = STORES.map(s => `<option value="${s.id}">${s.city}</option>`).join('');
const p2 = n => String(n).padStart(2, '0'), day = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const soon = new Date(); soon.setDate(soon.getDate() + 1); $('#b-date').min = $('#b-date').value = day(soon);
const hours = () => {
  const s = STORES.find(x => x.id === $('#b-store').value), v = $('#b-time').value;
  $('#b-time').innerHTML = Array.from({ length: s.close - s.open - 1 }, (_, i) => `<option>${p2(s.open + i)}:00</option>`).join('');
  if ([...$('#b-time').options].some(o => o.value === v)) $('#b-time').value = v;
};
$('#b-store').onchange = hours; hours();
$('#book').onsubmit = e => {
  e.preventDefault();
  const s = SERVICES.find(x => x.id === $('#b-service').value), t = STORES.find(x => x.id === $('#b-store').value);
  const d = $('#b-date').value, h = $('#b-time').value, name = $('#b-name').value.trim();
  if (!name) return $('#b-name').focus();
  store.set('cita', { s: s.id, t: t.id, d, h });
  const box = document.createElement('div'); box.className = 'ticket';
  const line = (tag, txt) => { const el = document.createElement(tag); el.textContent = txt; box.append(el); return el; };
  line('h3', `Te esperamos, ${name}`); line('p', s.name);
  line('p', `${new Date(d + 'T12:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })} a las ${h}`);
  line('p', s.id === 'video' ? `Por videollamada, hora de ${t.city}` : `${t.addr}, ${t.city}`);
  const b = line('button', 'Añadir a mi calendario'); b.type = 'button'; b.className = 'btn';
  b.onclick = () => {
    const a = d.replaceAll('-', ''), end = +h.slice(0, 2) * 60 + s.min, esc = x => x.replace(/[\\,;]/g, '\\$&');
    download(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pulpa//Demo//ES', 'BEGIN:VEVENT', `UID:${Date.now()}@pulpa.example`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;TZID=${t.tz}:${a}T${h.replace(':', '')}00`,
      `DTEND;TZID=${t.tz}:${a}T${p2(Math.floor(end / 60))}${p2(end % 60)}00`, `SUMMARY:${esc(`Pulpa: ${s.name} (demo)`)}`,
      `LOCATION:${esc(`${t.addr}, ${t.city}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), 'cita-pulpa.ics');
  };
  $('#ticket').replaceChildren(box);
};

/* ---------- Tiendas ---------- */
const drawStores = () => {
  $('#store-list').innerHTML = STORES.map(s => {
    const h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: s.tz }).format(new Date()), y = h >= s.open && h < s.close;
    return `<div><h3>${s.city}</h3><p class="open ${y ? 'y' : ''}">${y ? `Abierta hasta las ${s.close}:00` : `Cerrada, abre a las ${s.open}:00`}</p><p>${s.addr}</p><p>Todos los días, ${s.open}:00 a ${s.close}:00</p><p>${s.tel}</p><p>${s.extra}</p></div>`;
  }).join('');
};
drawStores(); setInterval(drawStores, 60000);

drawModel(); panel(); jar(); blend(); drawBag();
new ResizeObserver(() => { cutModel(); if (!mirror.live) mirror.render(); }).observe(stage);
addEventListener('hashchange', () => { const l = fromHash(); if (l) { remember(); look = l; refresh(); goMirror(); } });
