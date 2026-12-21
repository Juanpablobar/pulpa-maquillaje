// Espejo en vivo: detecta la cara con MediaPipe y pinta el maquillaje en un canvas.
// Todo ocurre en el navegador; ninguna imagen se envía a un servidor.
const V = '0.10.14', CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${V}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const LIP_OUT = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const LIP_IN = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const EYES = [
  { up: [33, 246, 161, 160, 159, 158, 157, 173, 133], low: [155, 154, 153, 145, 144, 163, 7], lid: [221, 222, 223, 224, 225, 113], dots: [31, 228, 229, 230], cheek: 50, edge: 234, bone: [116, 117, 118] },
  { up: [263, 466, 388, 387, 386, 385, 384, 398, 362], low: [382, 381, 380, 374, 373, 390, 249], lid: [441, 442, 443, 444, 445, 342], dots: [261, 448, 449, 450], cheek: 280, edge: 454, bone: [345, 346, 347] },
];
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

let landmarker, mode;
async function engine(want) {
  if (!landmarker) {
    const { FaceLandmarker, FilesetResolver } = await import(`${CDN}/vision_bundle.mjs`);
    const files = await FilesetResolver.forVisionTasks(`${CDN}/wasm`);
    const make = delegate => FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: want, numFaces: 1 });
    landmarker = await make('GPU').catch(() => make('CPU'));
    mode = want;
  }
  if (mode !== want) { await landmarker.setOptions({ runningMode: want }); mode = want; }
  return landmarker;
}

export function createMirror(canvas, { getLook, getSplit, onFace }) {
  const ctx = canvas.getContext('2d', { willReadFrequently: false });
  const video = document.createElement('video');
  video.playsInline = video.muted = true;
  let stream, raf = 0, pts = null, source = null, flip = false, token = 0, visible = true, last = -1, misses = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas);

  const drawSource = () => {
    ctx.save();
    if (flip) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  };
  const trace = (idx, off = 0) => { idx.forEach((i, n) => { const p = pts[i]; n ? ctx.lineTo(p.x + off, p.y) : ctx.moveTo(p.x + off, p.y); }); ctx.closePath(); };
  // Relleno con borde suave. Usa shadowBlur porque ctx.filter no existe en todos los Safari.
  function soft(path, color, alpha, blur, op = 'source-over') {
    if (alpha <= 0) return;
    const off = canvas.width * 2;
    ctx.save();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = Math.min(1, alpha);
    ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetX = off; ctx.fillStyle = '#000';
    ctx.beginPath(); path(-off); ctx.fill('evenodd');
    ctx.restore();
  }
  function glow(p, rx, ry, ang, color, alpha, op) {
    if (alpha <= 0 || rx < 1) return;
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.scale(1, ry / rx);
    ctx.globalCompositeOperation = op; ctx.globalAlpha = Math.min(1, alpha);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, color); g.addColorStop(.4, color + 'a6'); g.addColorStop(1, color + '00');
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }

  function paint(L) {
    const P = pts, fw = dist(P[234], P[454]), fh = dist(P[10], P[152]), size = Math.max(fw, fh * .72);
    const up = { x: (P[10].x - P[152].x) / fh, y: (P[10].y - P[152].y) / fh }, tilt = Math.atan2(up.x, -up.y);
    const W = canvas.width, H = canvas.height, split = getSplit();
    ctx.save();
    if (split != null) { ctx.beginPath(); ctx.rect(split * W, 0, W, H); ctx.clip(); }

    // Piel: todo menos ojos y boca, dentro del óvalo.
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H);
    for (const e of EYES) trace([...e.up, ...e.low]);
    trace(LIP_OUT); ctx.clip('evenodd');
    if (L.base.on) {
      soft(o => trace(OVAL, o), L.base.c, L.base.i * .55, size * .07);
      soft(o => trace(OVAL, o), L.base.c, L.base.i * .3, size * .07, 'soft-light');
    }
    ctx.save(); ctx.beginPath(); trace(OVAL); ctx.clip();
    for (const [k, e] of EYES.entries()) {
      const s = k ? -1 : 1, side = dist(P[4], P[e.edge]), out = P[e.edge].x < P[4].x ? 1 : -1;
      if (L.rubor.on) {
        const c = lerp(P[e.cheek], P[e.edge], .14);
        glow(c, side * .5, side * .34, tilt - out * .42, L.rubor.c, L.rubor.i * .42, 'source-over');
        glow(c, side * .5, side * .34, tilt - out * .42, L.rubor.c, L.rubor.i * .45, 'soft-light');
      }
      if (L.luz.on) glow(P[e.bone[1]], side * .3, side * .1, tilt - out * .6, L.luz.c, L.luz.i * .55, 'soft-light'),
        glow(P[e.bone[1]], side * .24, side * .07, tilt - out * .6, L.luz.c, L.luz.i * .3, 'screen');
    }
    if (L.luz.on) glow(lerp(P[6], P[4], .55), size * .16, size * .022, tilt + Math.PI / 2, L.luz.c, L.luz.i * .4, 'screen');
    ctx.restore();

    for (const e of EYES) {
      const ew = dist(P[e.up[0]], P[e.up[8]]);
      if (L.sombra.on) {
        const shape = o => trace([...e.up, ...e.lid], o);
        soft(shape, L.sombra.c, L.sombra.i * .55, ew * .2);
        soft(shape, L.sombra.c, L.sombra.i * .5, ew * .16, 'soft-light');
      }
      if (L.delineado.on) liner(e, ew, up, L.delineado);
    }
    ctx.restore();

    if (L.labios.on) {
      const { c, i, f } = L.labios, lips = o => { trace(LIP_OUT, o); trace(LIP_IN, o); }, b = size * .012;
      const k = f === 'tinte' ? .5 : 1;
      soft(lips, c, i * .8 * k, b, 'color');
      soft(lips, c, i * .5 * k, b, 'multiply');
      soft(lips, c, i * (f === 'mate' ? .42 : .24) * k, b);
      if (f === 'brillo') {
        const lw = dist(P[61], P[291]), open = Math.atan2(P[291].y - P[61].y, P[291].x - P[61].x);
        ctx.save(); ctx.beginPath(); lips(0); ctx.clip('evenodd');
        glow(lerp(P[14], P[17], .42), lw * .24, lw * .05, open, '#ffffff', .75 * i, 'soft-light');
        glow(lerp(P[14], P[17], .4), lw * .17, lw * .026, open, '#ffffff', .6 * i, 'screen');
        glow(lerp(P[37], P[82], .4), lw * .07, lw * .02, open, '#ffffff', .5 * i, 'screen');
        ctx.restore();
      }
    }
    if (L.pepitas.on) {
      const r = size * .0105;
      for (const e of EYES) e.dots.forEach(n => {
        const p = P[n], q = { x: p.x - up.x * size * .025, y: p.y - up.y * size * .025 };
        ctx.save(); ctx.globalAlpha = L.pepitas.i; ctx.translate(q.x, q.y);
        ctx.rotate(Math.atan2(q.y - P[e.up[4]].y, q.x - P[e.up[4]].x) + Math.PI / 2);
        ctx.shadowColor = '#0006'; ctx.shadowBlur = r * .6; ctx.shadowOffsetY = r * .3;
        ctx.fillStyle = L.pepitas.c; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.6, 0, 0, 7); ctx.fill();
        ctx.shadowColor = '#0000'; ctx.fillStyle = '#ffffff99'; ctx.beginPath(); ctx.ellipse(-r * .3, -r * .6, r * .25, r * .45, 0, 0, 7); ctx.fill();
        ctx.restore();
      });
    }
    ctx.restore();
    if (split != null) { ctx.fillStyle = '#fff'; ctx.fillRect(split * W - 1.5, 0, 3, H); }
  }

  function liner(e, ew, up, { c, i, d }) {
    const q = e.up.map(n => pts[n]), o = q[0], inn = q[8];
    const ax = { x: (o.x - inn.x) / ew, y: (o.y - inn.y) / ew }, wing = d === 'fino' ? .07 : .3;
    const tip = { x: o.x + (ax.x * .86 + up.x * .55) * ew * wing, y: o.y + (ax.y * .86 + up.y * .55) * ew * wing };
    const top = q.map((p, n) => { const t = ew * (d === 'fino' ? .045 : .075) * (1 - n / 8 * .75); return { x: p.x + up.x * t, y: p.y + up.y * t }; });
    ctx.save(); ctx.globalAlpha = i * .92; ctx.fillStyle = ctx.strokeStyle = c; ctx.shadowColor = c; ctx.shadowBlur = ew * .02;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    top.forEach((p, n) => { const nx = top[Math.min(n + 1, 8)]; ctx.quadraticCurveTo(p.x, p.y, (p.x + nx.x) / 2, (p.y + nx.y) / 2); });
    for (let n = 8; n >= 0; n--) ctx.lineTo(q[n].x, q[n].y);
    ctx.closePath(); ctx.fill();
    if (d === 'doble') {
      const lid = [...e.lid].reverse().map((n, k) => lerp(pts[n], q[Math.min(8, k + 1)], .38));
      ctx.lineWidth = ew * .045; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(lid[0].x, lid[0].y);
      for (let n = 1; n < 5; n++) ctx.quadraticCurveTo(lid[n].x, lid[n].y, (lid[n].x + lid[n + 1].x) / 2, (lid[n].y + lid[n + 1].y) / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function update(res, smooth) {
    const f = res.faceLandmarks?.[0];
    if (!f) { if (++misses > 6 || !smooth) { pts = null; onFace(false); } return; }
    misses = 0;
    const W = canvas.width, H = canvas.height, n = f.map(p => ({ x: (flip ? 1 - p.x : p.x) * W, y: p.y * H }));
    if (pts && smooth) {
      const ref = Math.abs(n[234].x - n[454].x) * .02 + 1;
      n.forEach((p, i) => { const o = pts[i], k = Math.min(1, .4 + dist(p, o) / ref * .6); p.x = o.x + (p.x - o.x) * k; p.y = o.y + (p.y - o.y) * k; });
    }
    pts = n; onFace(true);
  }
  const render = () => { if (!source) return; drawSource(); if (pts) paint(getLook()); };

  function loop() {
    raf = requestAnimationFrame(loop);
    if (!visible || video.readyState < 2 || video.currentTime === last) return;
    last = video.currentTime;
    if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; pts = null; }
    update(landmarker.detectForVideo(video, performance.now()), true);
    render();
  }
  function stop() {
    token++; cancelAnimationFrame(raf);
    stream?.getTracks().forEach(t => t.stop());
    stream = null; video.srcObject = null; source = null; pts = null; last = -1; misses = 0;
  }
  return {
    stop, render,
    get live() { return !!stream; },
    async camera() {
      stop(); const mine = token;
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' });
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      const drop = () => { s.getTracks().forEach(t => t.stop()); return false; };
      if (mine !== token) return drop();
      try { await engine('VIDEO'); } catch (e) { drop(); throw e; }
      if (mine !== token) return drop();
      stream = s; flip = true; source = video; video.srcObject = s;
      await video.play(); if (mine !== token) return false;
      loop(); return true;
    },
    async photo(file) {
      stop(); const mine = token, url = URL.createObjectURL(file), img = new Image();
      try {
        img.src = url; await img.decode();
        const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const lm = await engine('IMAGE'); if (mine !== token) return false;
        canvas.width = c.width; canvas.height = c.height; source = c; flip = false;
        update(lm.detect(c), false); render(); return true;
      } finally { URL.revokeObjectURL(url); }
    },
    // Color medio de mejillas y frente, sin maquillaje.
    skin() {
      if (!source || !pts) return null;
      drawSource();
      const r = Math.max(4, Math.round(dist(pts[234], pts[454]) * .035)), sum = [0, 0, 0]; let n = 0;
      for (const i of [50, 280, 151, 205, 425]) {
        const x = Math.round(pts[i].x - r), y = Math.round(pts[i].y - r);
        if (x < 0 || y < 0 || x + 2 * r > canvas.width || y + 2 * r > canvas.height) continue;
        const d = ctx.getImageData(x, y, 2 * r, 2 * r).data;
        for (let j = 0; j < d.length; j += 4) { sum[0] += d[j]; sum[1] += d[j + 1]; sum[2] += d[j + 2]; n++; }
      }
      render(); return n ? sum.map(v => v / n) : null;
    },
  };
}
