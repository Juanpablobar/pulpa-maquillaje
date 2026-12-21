// Las cinco piezas de la casa, modeladas con geometría simple y luz de estudio.
export function studio(T, renderer) {
  const s = new T.Scene(), box = (w, h, x, y, z, k, c = 0xffffff) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  s.add(new T.Mesh(new T.BoxGeometry(24, 24, 24), new T.MeshBasicMaterial({ color: 0x8d8789, side: T.BackSide })));
  box(3, 14, -9, 2, 4, 9); box(1.2, 14, 8, 1, 5, 12); box(9, 5, 0, 10, 2, 6); box(5, 9, 6, 1, -8, 2.4); box(4, 10, -5, 0, -9, 1.6); box(14, 3, 0, -9, 4, .5, 0xffb0a0);
  box(2.2, 16, -4, 1, 9, .04); box(1.6, 16, 3.5, 1, 10, .03); box(3, 16, 10, 1, -1, .05); box(3, 16, -10, 1, -1, .05);
  const p = new T.PMREMGenerator(renderer), env = p.fromScene(s, .02).texture; p.dispose(); return env;
}
export const mats = (T, shade) => ({
  silver: new T.MeshStandardMaterial({ color: 0xdedcdc, metalness: 1, side: T.DoubleSide, roughness: .13 }),
  flute: new T.MeshStandardMaterial({ color: 0xd2d0d0, metalness: 1, side: T.DoubleSide, roughness: .2, flatShading: true }),
  satin: new T.MeshStandardMaterial({ color: 0xbdbabb, metalness: 1, side: T.DoubleSide, roughness: .42 }),
  wax: new T.MeshPhysicalMaterial({ color: shade, side: T.DoubleSide, envMapIntensity: .55, roughness: .4, clearcoat: .45, clearcoatRoughness: .3 }),
  lacquer: new T.MeshPhysicalMaterial({ color: 0x3a040d, envMapIntensity: .5, roughness: .25, clearcoat: 1, clearcoatRoughness: .05 }),
  ink: new T.MeshStandardMaterial({ color: 0x120608, roughness: .5 }),
});
const mesh = (T, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
const lathe = (T, pts, n = 96) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);

export function bullet(T, m, r = .36, h = 1.25) {
  const pts = [[0, 0], [r, 0], [r, h * .55]];
  for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push([Math.max(.0001, r * Math.cos(a) ** .55), h * (.55 + .45 * Math.sin(a))]); }
  const g = lathe(T, pts, 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y - h * .55; if (k > 0) p.setY(i, h * .55 + k * (1 - .62 * (p.getX(i) / r + 1) / 2)); }
  g.computeVertexNormals(); return new T.Mesh(g, m);
}
export function lipstick(T, M) {
  const g = new T.Group(), tip = bullet(T, M.wax); tip.position.y = 1.75;
  g.add(mesh(T, lathe(T, [[0, 0], [.6, 0], [.62, .04], [.62, .16], [.6, .2]]), M.silver),
    mesh(T, new T.CylinderGeometry(.56, .56, 1.2, 24, 1), M.flute, 0, .8), mesh(T, lathe(T, [[.56, 1.4], [.6, 1.42], [.6, 1.52], [.47, 1.56], [.47, 2.02], [.44, 2.05], [.38, 2.05], [.38, 1.6]]), M.silver), tip);
  g.userData.tip = tip; return g;
}
export function cap(T, M) {
  const g = new T.Group();
  g.add(mesh(T, lathe(T, [[0, 0], [.58, 0], [.6, .03], [.6, .12], [.575, .16], [.575, 2.02], [.6, 2.05], [.6, 2.14], [.56, 2.2], [.3, 2.24], [0, 2.25]]), M.silver)); return g;
}
export function compact(T, M) {
  const g = new T.Group(), pow = M.wax.clone(); pow.roughness = .95; pow.clearcoat = 0;
  g.add(mesh(T, lathe(T, [[0, 0], [1.42, 0], [1.5, .06], [1.5, .22], [1.44, .28], [1.26, .28], [1.24, .2], [0, .2]]), M.silver), mesh(T, new T.CylinderGeometry(1.22, 1.22, .06, 72), pow, 0, .22));
  for (let i = 0; i < 12; i++) { const r = mesh(T, new T.CapsuleGeometry(.035, .62, 4, 10), pow); r.rotation.z = Math.PI / 2; const h = new T.Group(); h.add(r); r.position.set(.66, .25, 0); h.rotation.y = i * Math.PI / 6; g.add(h); }
  const lid = new T.Group(), face = mesh(T, lathe(T, [[0, .1], [1.42, .1], [1.5, .06], [1.5, -.04], [1.44, -.1], [1.3, -.1], [1.28, -.04], [0, -.04]]), M.silver, 0, 0, 1.5);
  lid.add(face); lid.position.set(0, .3, -1.5); lid.rotation.x = -1.95; g.add(lid); return g;
}
export function pen(T, M) {
  const g = new T.Group(), a = new T.Group();
  a.add(mesh(T, new T.CylinderGeometry(.17, .17, 2.9, 12), M.flute), mesh(T, new T.CylinderGeometry(.18, .18, .08, 48), M.silver, 0, 1.46), mesh(T, new T.CylinderGeometry(.18, .15, .1, 48), M.silver, 0, -1.5),
    mesh(T, new T.CylinderGeometry(.07, .15, .4, 48), M.silver, 0, 1.7), mesh(T, new T.ConeGeometry(.065, .42, 32), M.ink, 0, 2.1));
  a.rotation.z = -.5; a.position.set(-.35, 1.55, 0);
  const c = mesh(T, new T.CylinderGeometry(.19, .19, 1.35, 64), M.silver, 1.25, .68, .5); g.add(a, c); return g;
}
export function pot(T, M) {
  const g = new T.Group(), pig = M.wax.clone(); pig.roughness = .75; pig.clearcoat = .1;
  g.add(mesh(T, new T.CylinderGeometry(.95, .95, .62, 24), M.flute, 0, .36), mesh(T, lathe(T, [[0, 0], [1, 0], [1, .06], [.95, .08]]), M.silver), mesh(T, lathe(T, [[.95, .66], [1, .68], [1, .76], [.86, .78], [.84, .66]]), M.silver), mesh(T, lathe(T, [[0, .74], [.3, .73], [.6, .7], [.84, .72]]), pig));
  const lid = new T.Group(); lid.add(mesh(T, lathe(T, [[0, .2], [.9, .2], [1, .15], [1, -.12], [.93, -.12], [.93, .1], [0, .1]]), M.silver)); lid.position.set(1.32, .93, -.35); lid.rotation.z = -1.22; g.add(lid); return g;
}
export function chest(T, M, shades) {
  const g = new T.Group(), W = 4.4, D = 1.9;
  g.add(mesh(T, new T.BoxGeometry(W, .9, D), M.lacquer, 0, .45), mesh(T, new T.BoxGeometry(W + .06, .06, D + .06), M.silver, 0, .9), mesh(T, new T.BoxGeometry(W - .25, .05, D - .25), M.satin, 0, .93));
  const lid = new T.Group(); lid.add(mesh(T, new T.BoxGeometry(W, .3, D), M.lacquer, 0, .15, D / 2), mesh(T, new T.BoxGeometry(W + .04, .05, D + .04), M.silver, 0, 0, D / 2), mesh(T, new T.BoxGeometry(W - .3, .02, D - .3), M.satin, 0, -.03, D / 2));
  lid.position.set(0, .95, -D / 2); lid.rotation.x = -1.85; g.add(lid);
  shades.forEach((c, i) => { const w = M.wax.clone(); w.color.set(c); const x = -1.75 + i % 6 * .7, z = i < 6 ? -.38 : .42; g.add(mesh(T, new T.CylinderGeometry(.24, .24, .4, 48), M.silver, x, 1.1, z)); const b = bullet(T, w, .19, .72); b.position.set(x, 1.24, z); g.add(b); });
  return g;
}
