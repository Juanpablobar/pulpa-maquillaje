// La Barra en 3D: un solo canvas que se muda entre la portada y el grabado.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { studio, mats, lipstick, cap } from './pieces.js';

export function createObject(shade) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ alpha: true, antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const el = r.domElement, scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60), M = mats(T, shade);
  scene.environment = studio(T, r);
  const sun = new T.DirectionalLight(0xffffff, .9); sun.position.set(-4, 6, 6); scene.add(sun);
  const rig = new T.Group(), stick = lipstick(T, M), lid = cap(T, M), tip = stick.userData.tip;
  scene.add(rig); rig.add(stick, lid);

  // Grabado: textura transparente sobre un segmento de cilindro pegado al capuchón.
  const c = document.createElement('canvas'); c.width = c.height = 768;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const plate = new T.Mesh(new T.CylinderGeometry(.578, .578, .95, 48, 1, true, -.82, 1.64), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .8, metalness: .1, depthWrite: false }));
  plate.position.y = 1.12; lid.add(plate);

  let host = null, mode = 'portada', yaw = -.35, spin = 0, drag = null, seen = false, raf = 0, lift = 1, next = null, t0 = performance.now(), W = 1, H = 1;
  const cur = { sx: -.6, lx: .95, lz: -.7, s: 1, x: 0, y: -1.5, a: yaw };
  const goal = () => {
    const wide = W / H > 1.05;
    return mode === 'portada' ? { sx: -.62, lx: .95, lz: -.7, s: wide ? Math.min(1.12, W / H * .62) : .82, x: wide ? W / H * 1.22 : 0, y: wide ? -1.75 : -.85, a: yaw + spin }
      : { sx: -1.3, lx: .4, lz: .6, s: W / H < .9 ? 1.08 : 1.28, x: W / H < .9 ? 0 : -.22, y: -1.5, a: spin * .9 };
  };
  function frame(now) {
    raf = 0; if (!host || !seen) return;
    const dt = Math.min(.1, (now - t0) / 1000), k = calm ? 1 : 1 - Math.exp(-dt * 5), g = goal(); t0 = now;
    if (!drag && mode === 'grabado') spin *= 1 - k * .5;
    for (const n in cur) cur[n] += (g[n] - cur[n]) * k;
    if (next) { lift -= calm ? 1 : dt * 4; if (lift <= 0) { M.wax.color.set(next); next = null; } } else lift = Math.min(1, lift + (calm ? 1 : dt * 2.2));
    const e = 1 - (1 - Math.max(0, lift)) ** 3; tip.position.y = .75 + e * 1.02;
    stick.position.set(cur.sx, 0, mode === 'grabado' ? -1.2 : 0); lid.position.set(cur.lx, 0, cur.lz);
    lid.rotation.y = mode === 'portada' ? .27 - cur.x * .13 : 0; // el grabado mira a la cámara
    rig.scale.setScalar(cur.s); rig.position.set(cur.x, cur.y, 0); rig.rotation.y = cur.a + (calm || drag ? 0 : Math.sin(now / 2600) * .13);
    r.render(scene, cam); if (!calm || drag || next || lift < 1) wake();
  }
  const wake = () => { if (!raf && seen) raf = requestAnimationFrame(frame); };
  const fit = () => { if (!host) return; W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; r.setSize(W, H, false); cam.aspect = W / H; cam.position.set(0, .55, 9.6); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); wake(); if (calm) requestAnimationFrame(frame); };
  const ro = new ResizeObserver(fit), io = new IntersectionObserver(es => { for (const x of es) if (x.target === host) { seen = x.isIntersecting; t0 = performance.now(); wake(); } });
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, s: spin }; el.setPointerCapture(e.pointerId); wake(); });
  el.addEventListener('pointermove', e => { if (drag) { spin = drag.s + (e.clientX - drag.x) / 160; wake(); } });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { drag = null; wake(); });
  return {
    move(to, m) { if (host === to) return; if (host) { ro.unobserve(host); io.unobserve(host); } host = to; mode = m; spin = 0; seen = true; to.prepend(el); ro.observe(to); io.observe(to); fit(); },
    shade(h) { next = h; wake(); },
    async engrave(text, font) {
      await document.fonts.load(`200px ${font}`, text || 'A').catch(() => {});
      const x = c.getContext('2d'); x.clearRect(0, 0, 768, 768);
      if (text) {
        let s = 380; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${s}px ${font}`;
        s = Math.min(s, s * 600 / x.measureText(text).width); x.font = `${s}px ${font}`;
        const b = x.measureText(text), y = 384 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2;
        x.fillStyle = '#ffffffcc'; x.fillText(text, 387, y + 4); x.fillStyle = '#241014'; x.fillText(text, 384, y);
      }
      tex.needsUpdate = true; wake();
    },
  };
}
