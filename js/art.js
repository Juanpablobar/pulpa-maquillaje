// Ilustraciones en SVG: caras maquillables, frutas y envases.
let uid = 0;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const B = rgb(b); return hex(rgb(a).map((v, i) => v + (B[i] - v) * t)); };
export const toRgb = rgb;

const LINER = {
  fino: 'M205 316C221 287 258 283 281 317C258 291 224 295 205 316Z',
  gato: 'M180 288C192 296 200 299 208 299C226 280 260 282 281 317C256 291 226 295 210 316C198 311 188 303 180 288Z',
};
const rizos = (n, cx, cy, R, r, a0, a1) => Array.from({ length: n }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180;
  return `<circle cx="${(cx + R * Math.cos(a)).toFixed(0)}" cy="${(cy + R * Math.sin(a)).toFixed(0)}" r="${r}"/>`;
}).join('');
const CAP = '<path d="M174 306C156 170 220 98 300 98C380 98 444 170 426 306C420 244 398 204 374 186C330 204 262 202 226 186C200 206 180 246 174 306Z"/>';
const HAIR = {
  rizos: [`<ellipse cx="300" cy="260" rx="170" ry="176"/>${rizos(13, 300, 262, 158, 56, 138, 402)}`, CAP + rizos(7, 300, 262, 118, 30, 205, 335)],
  largo: ['<path d="M300 78C166 78 128 190 136 330C142 460 116 570 104 700L496 700C484 570 458 460 464 330C472 190 434 78 300 78Z"/>', '<path d="M300 100C216 106 172 190 168 352C184 262 236 204 306 146C364 204 416 262 432 352C428 190 384 106 300 100Z"/>'],
  bob: ['<path d="M300 80C160 80 134 200 138 330C140 420 132 470 150 492C200 510 400 510 450 492C468 470 460 420 462 330C466 200 440 80 300 80Z"/>', '<path d="M164 372C142 160 218 90 300 90C382 90 458 160 436 372C432 320 426 280 416 240C350 226 250 226 184 240C174 280 168 320 164 372Z"/>'],
  mono: ['<circle cx="300" cy="66" r="66"/><path d="M176 330C150 160 220 92 300 92C380 92 450 160 424 330Z"/>', CAP],
  corto: ['<path d="M178 300C160 150 214 76 312 70C408 68 446 150 422 300Z"/>', '<path d="M176 304C164 150 214 80 312 74C408 72 442 150 424 304C420 250 410 218 394 198C340 212 268 176 230 190C202 204 184 246 176 304Z"/>'],
};

export function face(m, label) {
  const id = 'f' + (++uid), s = m.skin, sh = mix(s, '#5a1020', .24), dk = mix(s, '#2a0810', .62), hi = mix(s, '#fff4e4', .3);
  const lip = mix(mix(s, '#b8404a', .42), '#5a1020', .08), hh = mix(m.hair, '#ffb27a', .2), h = HAIR[m.style], M = 'matrix(-1 0 0 1 600 0)';
  const eye = k => `<g ${k ? `transform="${M}"` : ''}>
    <path d="M207 316C222 288 258 285 279 317C262 334 226 336 207 316Z" fill="#fffaf5"/>
    <g clip-path="url(#${id}e)"><g class="iris${k ? ' r' : ''}"><circle cx="244" cy="311" r="17" fill="${m.iris}"/><circle cx="244" cy="311" r="8" fill="#12070a"/><circle cx="${k ? 249 : 239}" cy="304" r="4.5" fill="#fff"/></g><path d="M200 280H290V300C260 290 226 290 200 316Z" fill="#2a0810" opacity=".22"/></g></g>`;
  const eyeMk = k => `<g ${k ? `transform="${M}"` : ''}>
    <path d="M190 312C194 262 264 248 290 306C286 314 282 316 279 317C258 285 222 288 207 316C200 318 192 318 190 312Z" filter="url(#${id}b)" style="fill:var(--sombra);opacity:var(--sombra-o)"/>
    <g style="fill:var(--delineado);opacity:var(--delineado-o)"><path class="ln" d="${LINER.fino}"/><path class="ln2" d="M192 282C212 254 264 252 288 282C262 262 216 264 192 282Z"/></g>
    <ellipse cx="214" cy="382" rx="50" ry="33" transform="rotate(-24 214 382)" fill="url(#${id}r)" style="opacity:var(--rubor-o)"/>
    <ellipse cx="204" cy="352" rx="24" ry="8" transform="rotate(-32 204 352)" filter="url(#${id}b)" style="fill:var(--luz);opacity:var(--luz-o)"/>
    <g style="fill:var(--pepitas);opacity:var(--pepitas-o)">${[[204, 344, 40], [218, 355, 22], [234, 361, 6], [250, 361, -8]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="5.6" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g></g>`;
  return `<svg class="face" viewBox="0 0 600 700" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label || `Ilustración de ${m.name} con maquillaje`}">
  <defs><clipPath id="${id}e"><path d="M207 316C222 288 258 285 279 317C262 334 226 336 207 316Z"/></clipPath>
  <clipPath id="${id}f"><path d="M180 290C180 172 240 120 300 120C360 120 420 172 420 290C420 382 394 442 350 485C324 509 276 509 250 485C206 442 180 382 180 290Z"/></clipPath>
  <clipPath id="${id}s"><rect class="cut" x="0" y="0" width="600" height="700"/></clipPath>
  <radialGradient id="${id}r"><stop style="stop-color:var(--rubor)"/><stop offset=".45" style="stop-color:var(--rubor);stop-opacity:.7"/><stop offset="1" style="stop-color:var(--rubor);stop-opacity:0"/></radialGradient>
  <filter id="${id}b" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="4"/></filter></defs>
  <g fill="${m.hair}">${h[0]}</g>
  <path d="M84 700C96 606 186 580 252 556H348C414 580 504 606 516 700Z" fill="${m.top}"/>
  <path d="M250 440V556C262 612 338 612 350 556V440Z" fill="${s}"/><path d="M250 462C276 520 326 520 350 462V520C326 552 276 540 250 510Z" fill="${sh}"/>
  <g fill="${s}"><ellipse cx="178" cy="322" rx="17" ry="33"/><ellipse cx="422" cy="322" rx="17" ry="33"/></g><ellipse cx="423" cy="322" rx="9" ry="20" fill="${sh}"/>
  <path d="M180 290C180 172 240 120 300 120C360 120 420 172 420 290C420 382 394 442 350 485C324 509 276 509 250 485C206 442 180 382 180 290Z" fill="${s}"/>
  <g clip-path="url(#${id}f)"><path d="M430 200C410 330 400 420 318 512H440Z" fill="${sh}" opacity=".5"/><path d="M160 200C250 246 350 246 440 200V120H160Z" fill="${sh}" opacity=".55"/></g>
  <path d="M303 316C310 350 332 374 325 392C318 400 306 400 301 398C304 370 300 340 303 316Z" fill="${sh}" opacity=".75"/>
  <path d="M277 390C284 400 292 397 300 402C308 397 316 400 323 390" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>
  <path d="M296 300C292 340 290 360 294 380" fill="none" stroke="${hi}" stroke-width="6" stroke-linecap="round" opacity=".7"/>
  <g fill="${lip}"><path d="M247 428C268 422 285 415 293 417C297 419 303 419 307 417C315 415 332 422 353 428C338 462 320 475 300 475C280 475 262 462 247 428Z"/></g>
  ${eye(0)}${eye(1)}
  <g clip-path="url(#${id}s)"><g class="mk" clip-path="url(#${id}f)">${eyeMk(0)}${eyeMk(1)}
    <path d="M300 306C296 340 296 360 299 378" stroke-width="8" stroke-linecap="round" fill="none" style="stroke:var(--luz);opacity:var(--luz-o)"/>
    <g style="opacity:var(--labios-o)"><path d="M247 428C268 422 285 415 293 417C297 419 303 419 307 417C315 415 332 422 353 428C338 462 320 475 300 475C280 475 262 462 247 428Z" style="fill:var(--labios)"/></g>
    <g style="opacity:var(--gloss)" fill="#fff"><path d="M272 452C284 459 300 460 314 456C304 466 284 465 272 452Z"/><ellipse cx="284" cy="425" rx="8" ry="2.6" transform="rotate(-20 284 425)"/></g></g></g>
  <path d="M243 425C250 432 272 441 288 440C295 440 297 443 300 443C303 443 305 440 312 440C328 441 350 432 357 425" fill="none" stroke="#3a0814" stroke-width="3.5" stroke-linecap="round" opacity=".65"/>
  <g fill="none" stroke="#1c0d10" stroke-width="4" stroke-linecap="round"><path d="M206 316C222 287 258 284 280 317M206 316L195 309M212 306L203 297"/><path transform="${M}" d="M206 316C222 287 258 284 280 317M206 316L195 309M212 306L203 297"/></g>
  <g fill="${mix(m.hair, '#120608', .3)}"><path d="M194 270C214 242 254 238 283 256L282 268C254 254 220 255 194 270Z"/><path transform="${M}" d="M194 270C214 242 254 238 283 256L282 268C254 254 220 255 194 270Z"/></g>
  <g fill="${m.hair}">${h[1]}</g><path d="M222 150C248 122 284 114 318 118" fill="none" stroke="${hh}" stroke-width="12" stroke-linecap="round" opacity=".8"/>
  ${m.style === 'largo' ? '' : `<g stroke="#0c5a3d" stroke-width="3" fill="none"><path d="M178 354L170 378M178 354L186 382M422 354L414 382M422 354L430 378"/></g><g fill="#d4145a"><circle cx="169" cy="386" r="10"/><circle cx="187" cy="391" r="10"/><circle cx="413" cy="391" r="10"/><circle cx="431" cy="386" r="10"/></g>`}
  </svg>`;
}

export function wear(svg, look) {
  for (const k of ['labios', 'rubor', 'sombra', 'delineado', 'luz', 'pepitas']) {
    const v = look[k], f = k === 'labios' && v.f === 'tinte' ? .6 : k === 'luz' ? .8 : 1;
    svg.style.setProperty('--' + k, v.c);
    svg.style.setProperty(`--${k}-o`, v.on ? v.i * f : 0);
  }
  svg.style.setProperty('--gloss', look.labios.on && look.labios.f === 'brillo' ? .62 : 0);
  const d = look.delineado.d;
  svg.querySelectorAll('.ln').forEach(p => p.setAttribute('d', LINER[d === 'fino' ? 'fino' : 'gato']));
  svg.querySelectorAll('.ln2').forEach(p => p.style.display = d === 'doble' ? '' : 'none');
}

const seeds = (n, r0, r1, rx, ry, c) => Array.from({ length: n }, (_, i) => {
  const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * (i + .5) / n), a = i * 137.508, x = 100 + r * Math.cos(a * Math.PI / 180), y = 100 + r * Math.sin(a * Math.PI / 180);
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${(a + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${c}"/>`;
}).join('');
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${360 / n * i} 100 100)">${f}</g>`).join('');
export function slice(f) {
  const c = (r, col) => `<circle cx="100" cy="100" r="${r}" fill="${col}"/>`;
  const body = {
    puntos: () => c(98, f.rind) + c(88, '#f58fb4') + c(83, '#fff') + seeds(90, 6, 78, 1.5, 2.3, '#26131a'),
    centro: () => c(98, f.rind) + c(91, '#ffd9cf') + c(84, f.flesh) + c(50, '#f0606c') + seeds(26, 14, 44, 2.4, 3.6, '#ffe9b0'),
    pulpa: () => c(98, f.rind) + c(88, '#fff3dc') + c(74, '#f5a800') + seeds(26, 6, 66, 9, 11, '#ffc917') + seeds(26, 6, 66, 3.4, 5.4, '#26131a'),
    gajos: () => c(98, f.rind) + c(89, '#ffe3b8') + ring(10, 0, `<path d="M100 92L82 34C82 16 118 16 118 34Z" fill="${f.flesh}"/><path d="M96 74L88 38C90 28 98 26 100 26Z" fill="#ffb765"/>`),
    bayas: () => ring(12, 0, `<circle cx="100" cy="24" r="22" fill="${f.rind}"/><circle cx="94" cy="18" r="6" fill="#9a4380"/>`) + ring(8, 0, `<circle cx="100" cy="54" r="22" fill="${f.flesh}"/><circle cx="94" cy="48" r="6" fill="#b05a94"/>`) + c(24, f.rind) + '<circle cx="93" cy="93" r="7" fill="#9a4380"/>',
    hueso: () => c(98, f.rind) + c(90, '#c98a55') + c(82, f.flesh) + '<ellipse cx="100" cy="100" rx="34" ry="42" fill="#3a1508"/><ellipse cx="90" cy="86" rx="9" ry="16" fill="#8a4a2a"/>',
    kiwi: () => c(98, f.rind) + c(91, '#6aa02c') + c(84, f.flesh) + seeds(34, 34, 52, 2.2, 4.4, '#26131a') + '<ellipse cx="100" cy="100" rx="26" ry="22" fill="#f1f6cf"/>',
    coco: () => c(98, f.rind) + c(86, '#fff') + c(60, '#e9ded4') + '<path d="M46 100a54 54 0 0 1 108 0a60 60 0 0 0-108 0Z" fill="#cfc0b4"/>',
  }[f.kind]();
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
}

// Envases: usan --c como color del producto.
const C = 'style="fill:var(--c)"', G = '#0c4a34', g2 = '#0a3a29', W = '#fff';
const ART = {
  gajo: `<path d="M84 128V66C84 44 112 30 128 26C126 50 124 60 124 128Z" ${C}/><path d="M84 66C84 44 112 30 128 26C122 44 104 56 84 66Z" fill="${W}" opacity=".35"/><rect x="78" y="118" width="52" height="34" fill="#ffce2b"/><rect x="116" y="118" width="14" height="34" fill="#e0a800"/><path d="M68 150H140V232C140 240 134 244 126 244H82C74 244 68 240 68 232Z" fill="${G}"/><path d="M120 150H140V232C140 240 134 244 126 244H120Z" fill="${g2}"/>`,
  cachete: `<circle cx="104" cy="176" r="66" fill="${G}"/><circle cx="104" cy="172" r="58" fill="#ffe3cf"/><circle cx="104" cy="172" r="50" ${C}/><path d="M66 150C78 132 100 126 120 130C100 138 82 150 72 172Z" fill="${W}" opacity=".3"/><circle cx="104" cy="74" r="50" fill="${G}"/><circle cx="104" cy="74" r="40" fill="#cfeee6"/><path d="M78 92L118 46M96 98L128 62" stroke="${W}" stroke-width="7" stroke-linecap="round"/>`,
  cascara: `<rect x="80" y="112" width="48" height="132" rx="14" ${C}/><rect x="88" y="124" width="8" height="96" rx="4" fill="${W}" opacity=".5"/><path d="M82 26C82 18 126 18 126 26L130 112H78Z" fill="${G}"/><path d="M112 20C120 20 126 22 126 26L130 112H114Z" fill="${g2}"/>`,
  semilla: `<g transform="rotate(24 104 140)"><path d="M98 34L104 6L110 34Z" ${C}/><rect x="94" y="32" width="20" height="26" fill="#ffce2b"/><path d="M90 58H118V240C118 250 90 250 90 240Z" fill="${G}"/><path d="M109 58H118V240C118 245 114 247 109 248Z" fill="${g2}"/><rect x="90" y="196" width="28" height="22" ${C}/></g>`,
  rocio: `<path d="M94 20C94 8 114 8 114 20V58H94Z" fill="#ff7f86"/><rect x="82" y="56" width="44" height="28" rx="4" fill="${G}"/><path d="M70 104C70 92 78 84 90 84H118C130 84 138 92 138 104V228C138 238 130 244 120 244H88C78 244 70 238 70 228Z" fill="${W}" opacity=".75"/><path d="M76 132H132V226C132 234 126 238 118 238H90C82 238 76 234 76 226Z" ${C}/><rect x="84" y="142" width="8" height="78" rx="4" fill="${W}" opacity=".7"/>`,
  piel: `<rect x="84" y="24" width="40" height="50" rx="5" fill="${G}"/><rect x="112" y="24" width="12" height="50" rx="4" fill="${g2}"/><path d="M62 98C62 82 76 74 90 74H118C132 74 146 82 146 98V226C146 238 138 244 126 244H82C70 244 62 238 62 226Z" ${C}/><path d="M74 104C74 94 80 88 88 88V228C80 228 74 224 74 216Z" fill="${W}" opacity=".35"/>`,
  pepitas: `<g transform="rotate(-7 104 134)"><rect x="42" y="36" width="124" height="196" rx="10" fill="${W}"/><rect x="42" y="36" width="124" height="38" rx="10" fill="${G}"/>${Array.from({ length: 30 }, (_, i) => `<ellipse cx="${60 + i % 5 * 22}" cy="${94 + (i / 5 | 0) * 24}" rx="5" ry="8" transform="rotate(${i * 47 % 90 - 45} ${60 + i % 5 * 22} ${94 + (i / 5 | 0) * 24})" ${C} stroke="#0003"/>`).join('')}</g>`,
};
ART.medida = ART.gajo;
export const pack = id => `<svg class="pack" viewBox="0 0 208 260" aria-hidden="true"><ellipse cx="108" cy="246" rx="74" ry="9" fill="#2b0716" opacity=".16"/>${ART[id]}</svg>`;
