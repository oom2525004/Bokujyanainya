'use strict';
// =====================================================================
// props.js : 家具ビルダーと、いたずら対象の見た目（メーカー）
// =====================================================================

const PALETTE = {
  wood: 0xa8683c, woodLight: 0xc98a52, woodDark: 0x6b3e22, white: 0xffffff, cream: 0xf4f0e8, ink: 0x3b1f2b,
  gold: 0xf2c94c, pink: 0xff4f8b, yellow: 0xffd23f, blue: 0x4a6fd1, green: 0x3fae5a, red: 0xe0303a, gray: 0x9aa3ad, black: 0x26242a,
};

// ===================== 家具 =====================
// f: { kind, x, z, w, d, h, color, ... }  colliders 配列に当たり判定を追加する
function AddCollider(cols, x, z, w, d, h) { cols.push({ x, z, w, d, h }); }
const FURNITURE_BUILDERS = {
  table(r, f, cols) {
    const top = f.color || PALETTE.woodLight, leg = f.leg || PALETTE.wood;
    AddBox(r, f.w, 0.1, f.d, top, f.x, f.h - 0.05, f.z);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) AddBox(r, 0.1, f.h - 0.1, 0.1, leg, f.x + sx * (f.w / 2 - 0.1), (f.h - 0.1) / 2, f.z + sz * (f.d / 2 - 0.1));
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  clothtable(r, f, cols) {
    AddBox(r, f.w + 0.1, f.h, f.d + 0.1, f.cloth || PALETTE.white, f.x, f.h / 2, f.z);
    if (f.runner) AddBox(r, f.w + 0.12, 0.02, 0.4, f.runner, f.x, f.h + 0.005, f.z);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  roundtable(r, f, cols) {
    AddCyl(r, f.w / 2, f.w / 2, 0.08, f.color || PALETTE.white, f.x, f.h - 0.04, f.z, 28);
    AddCyl(r, 0.06, 0.06, f.h - 0.08, f.leg || PALETTE.ink, f.x, (f.h - 0.08) / 2, f.z); AddCyl(r, 0.3, 0.3, 0.04, f.leg || PALETTE.ink, f.x, 0.02, f.z);
    AddCollider(cols, f.x, f.z, f.w * 0.85, f.d * 0.85, f.h);
  },
  counter(r, f, cols) {
    AddBox(r, f.w, f.h - 0.08, f.d, f.color || PALETTE.cream, f.x, (f.h - 0.08) / 2, f.z);
    AddBox(r, f.w + 0.1, 0.08, f.d + 0.1, f.top || PALETTE.wood, f.x, f.h - 0.04, f.z);
    const n = Math.max(1, Math.floor(f.w / 1.2));
    for (let i = 0; i < n; i++) AddBox(r, 0.5, 0.05, 0.03, PALETTE.ink, f.x - f.w / 2 + (i + 0.5) * f.w / n, f.h * 0.7, f.z + f.d / 2 + 0.01);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  block(r, f, cols) {
    AddBox(r, f.w, f.h, f.d, f.color || PALETTE.wood, f.x, f.h / 2, f.z);
    if (f.top) AddBox(r, f.w + 0.04, 0.05, f.d + 0.04, f.top, f.x, f.h, f.z);
    for (let i = 0; i < (f.drawers || 0); i++) AddBox(r, f.w * 0.8, 0.03, 0.03, PALETTE.ink, f.x, f.h * (i + 0.6) / (f.drawers + 0.4), f.z + f.d / 2 + 0.01);
    if (!f.noCollide) AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  sofa(r, f, cols) {
    const c = f.color || 0x7a5cd6, dark = f.arm || c;
    AddBox(r, f.w, f.h, f.d, c, f.x, f.h / 2, f.z); AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
    const bh = f.h + 0.5, t = 0.35;
    if (f.back === '-x' || f.back === '+x') {
      const bx = f.x + (f.back === '-x' ? -1 : 1) * (f.w / 2 + t / 2 - 0.05);
      AddBox(r, t, bh, f.d, c, bx, bh / 2, f.z); AddCollider(cols, bx, f.z, t, f.d, bh);
      for (const s of [-1, 1]) { AddBox(r, f.w + 0.1, f.h + 0.2, 0.3, dark, f.x, (f.h + 0.2) / 2, f.z + s * (f.d / 2 + 0.1)); AddCollider(cols, f.x, f.z + s * (f.d / 2 + 0.1), f.w + 0.1, 0.3, f.h + 0.2); }
    } else {
      const bz = f.z + (f.back === '-z' ? -1 : 1) * (f.d / 2 + t / 2 - 0.05);
      AddBox(r, f.w, bh, t, c, f.x, bh / 2, bz); AddCollider(cols, f.x, bz, f.w, t, bh);
      for (const s of [-1, 1]) { AddBox(r, 0.3, f.h + 0.2, f.d + 0.1, dark, f.x + s * (f.w / 2 + 0.1), (f.h + 0.2) / 2, f.z); AddCollider(cols, f.x + s * (f.w / 2 + 0.1), f.z, 0.3, f.d + 0.1, f.h + 0.2); }
    }
    AddSphere(r, 0.22, f.pillow || PALETTE.yellow, f.x, f.h + 0.15, f.z - f.d * 0.25, 1, 1, 0.5);
  },
  shelf(r, f, cols) {
    AddBox(r, f.w, f.h, f.d, f.color || PALETTE.wood, f.x, f.h / 2, f.z);
    const colors = [PALETTE.pink, PALETTE.yellow, PALETTE.blue, 0x5fd38d, PALETTE.white, 0x7a5cd6];
    const rows = Math.floor(f.h / 0.6), per = Math.floor(f.w / 0.28);
    for (let r2 = 0; r2 < rows; r2++) for (let i = 0; i < per; i++) AddBox(r, 0.22, 0.35 + ((i * 7 + r2 * 3) % 4) * 0.04, f.d * 0.7, colors[(i + r2) % 6], f.x - f.w / 2 + 0.2 + i * 0.28, 0.3 + r2 * 0.6, f.z + f.d * 0.12);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  stool(r, f, cols) { AddCyl(r, f.w / 2, f.w / 2 - 0.05, f.h, f.color || PALETTE.woodLight, f.x, f.h / 2, f.z); AddCollider(cols, f.x, f.z, f.w, f.w, f.h); },
  // キャットタワー：階段状の台（重ならないように並べる）
  tower(r, f, cols) {
    for (const [dx, dz, h] of f.steps) {
      AddCyl(r, 0.09, 0.09, h, 0xe8d3a8, f.x + dx, h / 2, f.z + dz);
      for (let k = 0; k < 6; k++) AddTorus(r, 0.1, 0.015, 0xc9a66b, f.x + dx, 0.15 + k * (h - 0.2) / 6, f.z + dz).rotation.x = Math.PI / 2;
      AddBox(r, 0.8, 0.08, 0.8, f.color || 0xff9ec0, f.x + dx, h - 0.04, f.z + dz);
      AddCollider(cols, f.x + dx, f.z + dz, 0.8, 0.8, h);
    }
  },
  kotatsu(r, f, cols) {
    AddBox(r, f.w + 0.3, f.h - 0.08, f.d + 0.3, f.color || 0xe2553e, f.x, (f.h - 0.08) / 2, f.z);
    AddBox(r, f.w, 0.07, f.d, PALETTE.woodLight, f.x, f.h - 0.035, f.z);
    AddCollider(cols, f.x, f.z, f.w + 0.3, f.d + 0.3, f.h);
  },
  piano(r, f, cols) {
    AddBox(r, f.w, f.h - 0.35, f.d, PALETTE.black, f.x, 0.35 + (f.h - 0.35) / 2, f.z);
    for (const sx of [-1, 1]) AddBox(r, 0.12, 0.35, 0.12, PALETTE.black, f.x + sx * (f.w / 2 - 0.1), 0.175, f.z);
    AddBox(r, f.w * 0.9, 0.06, 0.25, PALETTE.white, f.x, f.h - 0.32, f.z + f.d / 2 + 0.12);
    for (let i = 0; i < 14; i++) AddBox(r, 0.05, 0.05, 0.14, PALETTE.black, f.x - f.w * 0.42 + i * f.w * 0.065, f.h - 0.27, f.z + f.d / 2 + 0.07);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  pedestal(r, f, cols) {
    AddBox(r, f.w, 0.12, f.d, f.color || 0xece6dc, f.x, 0.06, f.z);
    AddCyl(r, f.w * 0.32, f.w * 0.36, f.h - 0.2, f.color || 0xece6dc, f.x, f.h / 2, f.z);
    AddBox(r, f.w, 0.1, f.d, f.color || 0xece6dc, f.x, f.h - 0.05, f.z);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  plantbig(r, f, cols) {
    AddCyl(r, 0.3, 0.24, 0.5, f.color || 0xd2693a, f.x, 0.25, f.z);
    for (let i = 0; i < 6; i++) AddSphere(r, 0.32, PALETTE.green, f.x + Math.cos(i) * 0.2, 0.9 + (i % 3) * 0.35, f.z + Math.sin(i) * 0.2);
    AddCollider(cols, f.x, f.z, 0.6, 0.6, 2.2);
  },
  collider(r, f, cols) { AddCollider(cols, f.x, f.z, f.w, f.d, f.h); },
  rug(r, f) {
    const m = new THREE.Mesh(f.shape === 'rect' ? new THREE.PlaneGeometry(f.w, f.d) : new THREE.CircleGeometry(f.w / 2, 40), Mat(f.color));
    m.rotation.x = -Math.PI / 2; m.position.set(f.x, 0.012, f.z); m.receiveShadow = true; r.add(m);
    if (f.border) { const b = new THREE.Mesh(f.shape === 'rect' ? new THREE.PlaneGeometry(f.w + 0.3, f.d + 0.3) : new THREE.CircleGeometry(f.w / 2 + 0.15, 40), Mat(f.border)); b.rotation.x = -Math.PI / 2; b.position.set(f.x, 0.008, f.z); b.receiveShadow = true; r.add(b); }
  },
  cushion(r, f) { AddBox(r, f.w || 0.7, 0.1, f.d || 0.7, f.color || 0x7a5cd6, f.x, 0.05, f.z); },
  window(r, f, cols, st) {
    const z = -st.hz - 0.2;
    AddBox(r, f.w + 0.2, f.h + 0.2, 0.1, PALETTE.white, f.x, f.y || 2.1, z); AddBox(r, f.w, f.h, 0.1, f.color || 0x6fc3ff, f.x, f.y || 2.1, z + 0.04);
    AddBox(r, 0.06, f.h, 0.12, PALETTE.white, f.x, f.y || 2.1, z + 0.05);
  },
  frame(r, f, cols, st) {
    const onLeft = f.wall === 'left', x = onLeft ? -st.hx - 0.18 : f.x, z = onLeft ? f.z : -st.hz - 0.2;
    const fw = onLeft ? 0.08 : f.w, fd = onLeft ? f.w : 0.08;
    AddBox(r, fw, f.h, fd, f.border || PALETTE.ink, x, f.y || 2.1, z);
    AddBox(r, onLeft ? 0.06 : f.w - 0.2, f.h - 0.2, onLeft ? f.w - 0.2 : 0.06, f.color || PALETTE.yellow, x + (onLeft ? 0.03 : 0), f.y || 2.1, z + (onLeft ? 0 : 0.03));
  },
  chandelier(r, f) {
    const g = NewGroup(r, f.x, 3.2, f.z);
    AddCyl(g, 0.02, 0.02, 0.8, PALETTE.gold, 0, 0.4, 0); AddTorus(g, 0.6, 0.04, PALETTE.gold, 0, 0, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; AddCyl(g, 0.03, 0.03, 0.14, PALETTE.white, Math.cos(a) * 0.6, 0.08, Math.sin(a) * 0.6); Place(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), MatGlow(0xfff2a8)), g, Math.cos(a) * 0.6, 0.2, Math.sin(a) * 0.6); }
    AddOcta(g, 0.12, 0xbfe8ff, 0, -0.25, 0);
  },
  butsudan(r, f, cols) {
    AddBox(r, f.w, f.h, f.d, PALETTE.black, f.x, f.h / 2, f.z);
    AddBox(r, f.w * 0.7, f.h * 0.5, 0.05, PALETTE.gold, f.x, f.h * 0.6, f.z + f.d / 2 + 0.01);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  watercooler(r, f, cols) {
    AddBox(r, 0.5, 1.0, 0.5, PALETTE.white, f.x, 0.5, f.z);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16), new THREE.MeshToonMaterial({ color: 0x8fd3ff, transparent: true, opacity: 0.75 })); b.position.set(f.x, 1.25, f.z); r.add(b);
    AddCollider(cols, f.x, f.z, 0.5, 0.5, 1.5);
  },
  decorcat(r, f) { const m = new CatModel(r); m.ApplyLook(f.look); m.Root.position.set(f.x, f.y || 0, f.z); m.Root.rotation.y = f.rot || 0; m.SetSleep(true); (r.userData.decorCats = r.userData.decorCats || []).push(m); },
  fountain(r, f, cols) {
    AddCyl(r, 1.0, 1.1, 0.4, 0xece6dc, f.x, 0.2, f.z, 28);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.05, 28), MatGlow(0x7fd6ff, 0.8)); w.position.set(f.x, 0.38, f.z); r.add(w);
    AddCyl(r, 0.12, 0.16, 1.1, 0xece6dc, f.x, 0.75, f.z); AddCyl(r, 0.4, 0.2, 0.12, 0xece6dc, f.x, 1.3, f.z);
    AddCollider(cols, f.x, f.z, 2.0, 2.0, 1.4);
  },
};

// ===================== いたずら対象の見た目（基準点は足元 y=0） =====================
// 「before/after」で見た目が切り替わる物は userData.a / userData.b を持つ
function SwapGroups(g) { const a = NewGroup(g), b = NewGroup(g); g.userData.a = a; g.userData.b = b; return [a, b]; }
// 爪とぎ跡（axis: 跡を付ける面の向き 'x' or 'z'）
function AddMarks(p, ox, oy, oz, axis, color = 0xf4f0e8) {
  for (let i = 0; i < 4; i++) { const m = AddBox(p, axis === 'x' ? 0.02 : 0.04, 0.42, axis === 'x' ? 0.04 : 0.02, color, ox + (axis === 'z' ? i * 0.09 : 0), oy, oz + (axis === 'x' ? i * 0.09 : 0)); m.rotation[axis === 'x' ? 'x' : 'z'] = 0.3; }
}
function AddCurtain(g, color, dz, width = 0.9) {
  const pivot = NewGroup(g, 0, 3.05, dz); g.userData.tilt = pivot;
  AddCyl(g, 0.03, 0.03, width + 0.4, 0xb08860, 0, 3.1, dz).rotation.z = Math.PI / 2;
  const n = Math.round(width / 0.22);
  for (let i = 0; i < n; i++) AddBox(pivot, 0.22, 2.7, 0.06, color, -width / 2 + 0.11 + i * 0.22, -1.35, (i % 2) * 0.05);
}
function AddScreen(p, tex, w, h, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); p.add(m); return m; }
function AddWallPanel(g, wall, dist, w, h, y, colorFrame, colorPaper) {
  // 壁（後ろ or 右）に貼り付くパネル
  const p = NewGroup(g, wall === 'right' ? dist : 0, y, wall === 'right' ? 0 : dist);
  if (wall === 'right') p.rotation.y = -Math.PI / 2;
  AddBox(p, w + 0.1, h + 0.1, 0.05, colorFrame, 0, 0, 0); AddBox(p, w, h, 0.06, colorPaper, 0, 0, 0.01);
  return p;
}
const MAKERS = {
  none() { return new THREE.Group(); },
  vase(c = PALETTE.blue, flower = PALETTE.pink) { const g = new THREE.Group(); AddCyl(g, 0.09, 0.14, 0.42, c, 0, 0.21, 0); AddCyl(g, 0.12, 0.08, 0.08, c, 0, 0.46, 0); AddSphere(g, 0.09, flower, 0, 0.58, 0); return g; },
  cup(c = PALETTE.white) { const g = new THREE.Group(); AddCyl(g, 0.09, 0.07, 0.16, c, 0, 0.08, 0); AddTorus(g, 0.05, 0.015, c, 0.1, 0.08, 0).rotation.y = Math.PI / 2; return g; },
  plates() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) AddCyl(g, 0.2, 0.17, 0.035, PALETTE.white, 0, 0.02 + i * 0.04, 0); return g; },
  fishbowl() { const g = new THREE.Group(); Place(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshToonMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.7 })), g, 0, 0.2, 0); AddSphere(g, 0.05, 0xff8a00, 0.04, 0.18, 0, 1.4, 1, 0.6); return g; },
  plant() { const g = new THREE.Group(); AddCyl(g, 0.18, 0.13, 0.26, 0xd2693a, 0, 0.13, 0); for (let i = 0; i < 5; i++) AddSphere(g, 0.12, PALETTE.green, Math.cos(i * 1.3) * 0.1, 0.36 + (i % 2) * 0.1, Math.sin(i * 1.3) * 0.1); return g; },
  remote() { const g = new THREE.Group(); AddBox(g, 0.1, 0.04, 0.3, 0x333344, 0, 0.02, 0); for (let i = 0; i < 3; i++) AddBox(g, 0.03, 0.02, 0.03, [PALETTE.pink, PALETTE.yellow, 0x5fd38d][i], -0.025 + i * 0.025, 0.05, 0.08); return g; },
  photo() { const g = new THREE.Group(); const f = AddBox(g, 0.32, 0.26, 0.04, PALETTE.woodLight, 0, 0.13, 0); f.rotation.x = -0.2; const p = AddBox(g, 0.24, 0.18, 0.01, 0xffb3c7, 0, 0.14, 0.03); p.rotation.x = -0.2; return g; },
  clock() { const g = new THREE.Group(); AddCyl(g, 0.13, 0.13, 0.08, PALETTE.pink, 0, 0.15, 0).rotation.x = Math.PI / 2; AddCyl(g, 0.1, 0.1, 0.02, PALETTE.white, 0, 0.15, 0.04).rotation.x = Math.PI / 2; for (const s of [-1, 1]) AddSphere(g, 0.05, PALETTE.yellow, 0.09 * s, 0.28, 0); return g; },
  marks(ox = -0.3, oy = 0.36, oz = 0, axis = 'x') { const g = new THREE.Group(); const [, b] = SwapGroups(g); AddMarks(b, ox, oy, oz, axis); return g; },
  tp() { const g = new THREE.Group(); AddCyl(g, 0.05, 0.05, 0.8, 0xcccccc, 0.6, 0.4, 0); AddBox(g, 0.4, 0.06, 0.4, 0xcccccc, 0.6, 0.03, 0); AddCyl(g, 0.16, 0.16, 0.28, PALETTE.white, 0.45, 0.7, 0).rotation.z = Math.PI / 2;
    const [, b] = SwapGroups(g); for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.5), Mat(PALETTE.white)); p.rotation.x = -Math.PI / 2; p.rotation.z = Math.sin(i * 0.8) * 0.6; p.position.set(0.2 - i * 0.42, 0.02 + i * 0.001, Math.sin(i * 0.9) * 0.7); b.add(p); } return g; },
  pc() { const g = new THREE.Group(); AddBox(g, 0.8, 0.04, 0.26, 0xdddddd, 0, 0.02, 0.05); AddBox(g, 0.12, 0.35, 0.12, PALETTE.ink, 0.15, 0.17, -0.3); AddBox(g, 1.0, 0.62, 0.08, PALETTE.ink, 0.15, 0.58, -0.32);
    const [a, b] = SwapGroups(g); AddScreen(a, TEX.MonitorNormal, 0.9, 0.54, 0.15, 0.58, -0.27); AddScreen(b, TEX.MonitorMessed, 0.9, 0.54, 0.15, 0.58, -0.27); return g; },
  tissue() { const g = new THREE.Group(); AddBox(g, 0.36, 0.12, 0.2, PALETTE.white, 0, 0.06, 0); AddBox(g, 0.37, 0.04, 0.21, 0xff9ec0, 0, 0.04, 0); AddSphere(g, 0.06, PALETTE.white, 0, 0.14, 0, 1, 1.4, 0.5); return g; },
  curtain(c = 0xff9ec0, dz = -0.65) { const g = new THREE.Group(); AddCurtain(g, c, dz); return g; },
  fish() { const g = new THREE.Group(); AddCyl(g, 0.24, 0.2, 0.03, PALETTE.white, 0, 0.015, 0); const [a, b] = SwapGroups(g);
    AddSphere(a, 0.16, 0xc98a52, 0, 0.08, 0, 1.4, 0.45, 0.6); AddCone(a, 0.08, 0.14, PALETTE.wood, -0.27, 0.08, 0, 4).rotation.z = Math.PI / 2;
    AddBox(b, 0.42, 0.02, 0.02, PALETTE.white, 0, 0.05, 0); for (let i = 0; i < 5; i++) AddBox(b, 0.02, 0.02, 0.16, PALETTE.white, -0.12 + i * 0.06, 0.05, 0); AddSphere(b, 0.05, PALETTE.white, 0.22, 0.06, 0); return g; },
  hairball(c = 0xd9b07a) { const g = new THREE.Group(); const [, b] = SwapGroups(g); AddSphere(b, 0.32, c, 0, 0.02, 0, 1.4, 0.06, 1); AddSphere(b, 0.16, 0x9a6a3a, 0, 0.11, 0, 1.4, 0.8, 1); return g; },
  trash() { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'x'; g.userData.tiltAngle = -1.4;
    AddCyl(t, 0.22, 0.18, 0.55, 0x8aa0b0, 0, 0.275, 0); AddCyl(t, 0.24, 0.24, 0.05, 0x6d8292, 0, 0.57, 0); return g; },
  sock(c = PALETTE.pink) { const g = new THREE.Group(); AddBox(g, 0.13, 0.05, 0.34, c, 0, 0.03, 0); AddBox(g, 0.13, 0.05, 0.18, c, 0.07, 0.03, 0.22); AddBox(g, 0.135, 0.055, 0.05, PALETTE.white, 0, 0.03, -0.1); return g; },
  // 隠れ箱（段ボール／みかん箱／ギフト箱など）
  hidebox(c = 0xc8955a, label = PALETTE.white, ribbon = null) {
    const g = new THREE.Group();
    AddBox(g, 0.95, 0.04, 0.75, c, 0, 0.02, 0); AddBox(g, 0.95, 0.6, 0.04, c, 0, 0.3, -0.36); AddBox(g, 0.95, 0.6, 0.04, c, 0, 0.3, 0.36); AddBox(g, 0.04, 0.6, 0.75, c, -0.46, 0.3, 0); AddBox(g, 0.04, 0.6, 0.75, c, 0.46, 0.3, 0);
    AddBox(g, 0.4, 0.12, 0.01, label, 0, 0.35, 0.385);
    if (ribbon) { AddBox(g, 0.1, 0.62, 0.77, ribbon, 0, 0.31, 0); AddBox(g, 0.97, 0.62, 0.1, ribbon, 0, 0.31, 0); }
    // 空いている時：フタが開いている
    const open = NewGroup(g); g.userData.open = open;
    for (const s of [-1, 1]) { const f = AddBox(open, 0.95, 0.02, 0.36, c, 0, 0.62, 0.51 * s); f.rotation.x = 0.6 * s; }
    // 猫が入っている時：フタを完全に閉じる（ガムテープ／リボン付き）
    const lid = NewGroup(g); g.userData.lid = lid; lid.visible = false;
    for (const s of [-1, 1]) AddBox(lid, 0.97, 0.03, 0.385, c, 0, 0.615, 0.19 * s);
    AddBox(lid, 0.97, 0.012, 0.02, 0x8a6236, 0, 0.632, 0);                           // フタの合わせ目
    AddBox(lid, ribbon ? 0.12 : 0.16, 0.014, 0.79, ribbon || 0xd8c49a, 0, 0.635, 0); // テープ
    if (ribbon) { AddBox(lid, 0.99, 0.014, 0.12, ribbon, 0, 0.636, 0); for (const s of [-1, 1]) { const b = AddSphere(lid, 0.1, ribbon, 0.1 * s, 0.68, 0, 1.2, 0.6, 0.6); b.rotation.z = 0.5 * s; } }
    return g;
  },
  // ---- 猫カフェ ----
  latte() { const g = new THREE.Group(); AddCyl(g, 0.16, 0.14, 0.02, PALETTE.white, 0, 0.01, 0); AddCyl(g, 0.11, 0.08, 0.13, PALETTE.white, 0, 0.085, 0); AddCyl(g, 0.1, 0.1, 0.01, 0xd9a066, 0, 0.15, 0); AddSphere(g, 0.035, PALETTE.white, -0.02, 0.157, 0, 1, 0.2, 1); AddSphere(g, 0.035, PALETTE.white, 0.02, 0.157, 0, 1, 0.2, 1); return g; },
  parfait() { const g = new THREE.Group(); AddCyl(g, 0.1, 0.05, 0.3, 0xdff6ff, 0, 0.15, 0); [0xff8fb1, PALETTE.white, 0x8b5a2b].forEach((c, i) => AddSphere(g, 0.09, c, 0, 0.1 + i * 0.09, 0)); AddSphere(g, 0.04, PALETTE.red, 0, 0.4, 0); return g; },
  cake() { const g = new THREE.Group(); AddCyl(g, 0.18, 0.16, 0.02, PALETTE.white, 0, 0.01, 0); const s = AddCyl(g, 0.15, 0.15, 0.14, 0xfff3e0, 0, 0.09, 0, 3); s.rotation.y = 0.5; AddSphere(g, 0.045, PALETTE.red, 0, 0.19, 0); return g; },
  maneki() { const g = new THREE.Group(); AddSphere(g, 0.14, PALETTE.white, 0, 0.14, 0, 1, 1.1, 0.9); AddSphere(g, 0.11, PALETTE.white, 0, 0.33, 0); for (const s of [-1, 1]) AddCone(g, 0.04, 0.07, PALETTE.white, 0.07 * s, 0.44, 0, 4); AddSphere(g, 0.05, PALETTE.white, 0.12, 0.38, 0.03); AddTorus(g, 0.08, 0.015, PALETTE.red, 0, 0.24, 0).rotation.x = Math.PI / 2; AddCyl(g, 0.04, 0.04, 0.01, PALETTE.gold, 0, 0.16, 0.13).rotation.x = Math.PI / 2; return g; },
  menustand() { const g = new THREE.Group(); for (const s of [-1, 1]) { const b = AddBox(g, 0.22, 0.3, 0.02, PALETTE.woodDark, 0, 0.15, 0.05 * s); b.rotation.x = 0.25 * s; } return g; },
  flag() { const g = new THREE.Group(); const [, b] = SwapGroups(g); AddCyl(b, 0.015, 0.015, 0.8, PALETTE.ink, 0.25, 0.4, 0); const f = AddCone(b, 0.15, 0.3, PALETTE.red, 0.4, 0.7, 0, 3); f.rotation.z = -Math.PI / 2; return g; },
  noren(c = 0x2d4f8a, dz = -0.5) { const g = new THREE.Group(); const pivot = NewGroup(g, 0, 2.6, dz); g.userData.tilt = pivot; AddCyl(g, 0.03, 0.03, 1.6, PALETTE.wood, 0, 2.62, dz).rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) AddBox(pivot, 0.42, 0.9, 0.03, c, -0.46 + i * 0.46, -0.45, 0); return g; },
  cream() { const g = new THREE.Group(); AddCyl(g, 0.16, 0.1, 0.12, 0xdff6ff, 0, 0.06, 0); const [a] = SwapGroups(g); AddSphere(a, 0.14, PALETTE.white, 0, 0.13, 0, 1, 0.7, 1); AddCone(a, 0.06, 0.1, PALETTE.white, 0, 0.24, 0); return g; },
  register() { const g = new THREE.Group(); AddBox(g, 0.5, 0.22, 0.4, 0x5a6b7a, 0, 0.11, 0); AddBox(g, 0.3, 0.14, 0.04, 0x1b2233, 0, 0.3, -0.1); for (let i = 0; i < 6; i++) AddBox(g, 0.06, 0.03, 0.06, PALETTE.white, -0.15 + (i % 3) * 0.1, 0.235, 0.05 + Math.floor(i / 3) * 0.09); return g; },
  glove(c = PALETTE.pink) { const g = new THREE.Group(); AddBox(g, 0.18, 0.05, 0.24, c, 0, 0.03, 0); AddBox(g, 0.06, 0.05, 0.1, c, 0.1, 0.03, 0.06); AddBox(g, 0.19, 0.055, 0.06, PALETTE.white, 0, 0.03, -0.11); return g; },
  tray(c = 0x6b3e22) { const g = new THREE.Group(); AddBox(g, 0.6, 0.05, 0.45, PALETTE.gray, 0, 0.025, 0); AddBox(g, 0.52, 0.02, 0.37, c, 0, 0.055, 0); return g; },
  // ---- 和室 ----
  yunomi() { const g = new THREE.Group(); AddCyl(g, 0.07, 0.06, 0.13, 0x5f8a4e, 0, 0.065, 0); AddCyl(g, 0.06, 0.06, 0.01, 0x9ccf6a, 0, 0.125, 0); return g; },
  mikan() { const g = new THREE.Group(); AddSphere(g, 0.09, 0xff9a1f, 0, 0.08, 0, 1, 0.85, 1); AddSphere(g, 0.02, 0x3fae5a, 0, 0.16, 0); AddSphere(g, 0.08, 0xff9a1f, 0.14, 0.07, 0.05, 1, 0.85, 1); return g; },
  kyusu() { const g = new THREE.Group(); AddSphere(g, 0.13, 0x6b4a3a, 0, 0.12, 0, 1, 0.85, 1); AddCyl(g, 0.02, 0.03, 0.14, 0x6b4a3a, 0.14, 0.14, 0).rotation.z = -0.9; AddCyl(g, 0.02, 0.02, 0.16, 0x6b4a3a, -0.16, 0.13, 0).rotation.z = Math.PI / 2; AddSphere(g, 0.03, 0x6b4a3a, 0, 0.24, 0); return g; },
  daruma() { const g = new THREE.Group(); AddSphere(g, 0.17, PALETTE.red, 0, 0.17, 0, 1, 1.1, 1); AddSphere(g, 0.1, 0xfff1de, 0, 0.22, 0.1, 1, 0.9, 0.6); AddSphere(g, 0.02, PALETTE.ink, -0.04, 0.24, 0.16); return g; },
  kokeshi() { const g = new THREE.Group(); AddCyl(g, 0.06, 0.07, 0.26, 0xe8c48a, 0, 0.13, 0); AddTorus(g, 0.065, 0.015, PALETTE.red, 0, 0.18, 0).rotation.x = Math.PI / 2; AddSphere(g, 0.08, 0xffe8cc, 0, 0.33, 0); AddSphere(g, 0.083, PALETTE.black, 0, 0.36, -0.01, 1, 0.7, 1); return g; },
  ikebana() { const g = new THREE.Group(); AddCyl(g, 0.12, 0.1, 0.22, 0x2d4f8a, 0, 0.11, 0); for (let i = 0; i < 3; i++) { const s = AddCyl(g, 0.01, 0.01, 0.5, 0x5a3a2a, Math.cos(i * 2) * 0.05, 0.42, Math.sin(i * 2) * 0.05); s.rotation.z = (i - 1) * 0.4; AddSphere(g, 0.05, [PALETTE.pink, PALETTE.white, PALETTE.yellow][i], (i - 1) * 0.2, 0.64, Math.sin(i * 2) * 0.05); } return g; },
  shoji(dz = -0.45) { const g = new THREE.Group(); const p = AddWallPanel(g, 'back', dz, 1.6, 1.9, 1.15, PALETTE.woodLight, 0xfffbef);
    for (let i = 1; i < 4; i++) AddBox(p, 0.03, 1.9, 0.08, PALETTE.woodLight, -0.8 + i * 0.4, 0, 0.02); for (let j = 1; j < 5; j++) AddBox(p, 1.6, 0.03, 0.08, PALETTE.woodLight, 0, -0.95 + j * 0.38, 0.02);
    const [, b] = SwapGroups(g); const hp = NewGroup(b, 0, 1.15, dz + 0.05); for (let i = 0; i < 6; i++) AddSphere(hp, 0.12, 0x4a3a2a, -0.55 + (i % 3) * 0.55, -0.5 + Math.floor(i / 3) * 0.6, 0, 1, 1, 0.1); return g; },
  fusuma(dx = 0.45) { const g = new THREE.Group(); const p = AddWallPanel(g, 'right', dx, 1.8, 1.9, 1.0, PALETTE.woodDark, 0xe9e2c6);
    AddSphere(p, 0.25, 0x7fb08a, -0.3, 0.3, 0.05, 1.6, 0.6, 0.1); AddSphere(p, 0.18, 0x7fb08a, 0.4, 0.5, 0.05, 1.6, 0.6, 0.1);
    const [, b] = SwapGroups(g); AddMarks(b, dx - 0.05, 0.75, -0.15, 'x', 0x7a5a3a); return g; },
  kakejiku(dz = -0.42) { const g = new THREE.Group(); const pivot = NewGroup(g, 0, 2.5, dz); g.userData.tilt = pivot; AddBox(pivot, 0.7, 1.4, 0.03, 0xeee3c8, 0, -0.75, 0); AddBox(pivot, 0.8, 0.06, 0.06, PALETTE.woodDark, 0, -0.03, 0); AddBox(pivot, 0.8, 0.06, 0.06, PALETTE.woodDark, 0, -1.47, 0); AddSphere(pivot, 0.18, PALETTE.ink, 0, -0.7, 0.02, 1, 1, 0.1); return g; },
  bonsai() { const g = new THREE.Group(); AddBox(g, 0.36, 0.1, 0.22, 0x3a4a5a, 0, 0.05, 0); const t = AddCyl(g, 0.03, 0.05, 0.3, 0x6b4a3a, 0, 0.24, 0); t.rotation.z = 0.3; const [a, b] = SwapGroups(g);
    for (let i = 0; i < 4; i++) AddSphere(a, 0.11, 0x2f7a3a, -0.1 + i * 0.08, 0.38 + (i % 2) * 0.06, 0, 1.3, 0.7, 1); AddSphere(b, 0.04, 0x2f7a3a, 0.05, 0.38, 0); return g; },
  yarn(c = 0xe0303a) { const g = new THREE.Group(); AddSphere(g, 0.13, c, 0, 0.13, 0); AddTorus(g, 0.1, 0.012, 0xffffff, 0, 0.13, 0).rotation.y = 0.6; return g; },
  orin() { const g = new THREE.Group(); AddBox(g, 0.4, 0.06, 0.4, 0x8a1f2a, 0, 0.03, 0); AddCyl(g, 0.12, 0.09, 0.1, PALETTE.gold, 0, 0.11, 0); return g; },
  oldglasses() { const g = new THREE.Group(); for (const s of [-1, 1]) AddTorus(g, 0.06, 0.012, 0x6b4a3a, 0.08 * s, 0.03, 0).rotation.x = Math.PI / 2; AddBox(g, 0.05, 0.01, 0.01, 0x6b4a3a, 0, 0.03, 0); return g; },
  // ---- オフィス ----
  papers() { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const p = AddBox(g, 0.3, 0.03, 0.4, i % 2 ? PALETTE.white : 0xf0f0e8, 0, 0.015 + i * 0.03, 0); p.rotation.y = Rand(-0.15, 0.15); } return g; },
  mouse() { const g = new THREE.Group(); AddSphere(g, 0.06, 0x333344, 0, 0.03, 0, 1, 0.6, 1.5); AddCyl(g, 0.005, 0.005, 0.3, 0x333344, 0, 0.02, -0.2).rotation.x = Math.PI / 2; return g; },
  penstand() { const g = new THREE.Group(); AddCyl(g, 0.06, 0.06, 0.14, 0x4a6fd1, 0, 0.07, 0); for (let i = 0; i < 4; i++) AddCyl(g, 0.01, 0.01, 0.2, [PALETTE.red, PALETTE.black, PALETTE.blue, PALETTE.yellow][i], Math.cos(i * 1.6) * 0.03, 0.2, Math.sin(i * 1.6) * 0.03).rotation.z = (i - 1.5) * 0.15; return g; },
  trophy(c = PALETTE.gold) { const g = new THREE.Group(); AddBox(g, 0.2, 0.08, 0.2, PALETTE.woodDark, 0, 0.04, 0); AddCyl(g, 0.03, 0.04, 0.15, c, 0, 0.15, 0); AddCyl(g, 0.12, 0.05, 0.16, c, 0, 0.3, 0); for (const s of [-1, 1]) AddTorus(g, 0.05, 0.012, c, 0.13 * s, 0.31, 0); return g; },
  whiteboard(dz = -0.55) { const g = new THREE.Group(); const p = NewGroup(g, 0, 1.5, dz); AddBox(p, 2.0, 1.2, 0.05, 0xc0c8d0, 0, 0, 0); const [a, b] = SwapGroups(g); AddScreen(a, TEX.Board, 1.9, 1.1, 0, 1.5, dz + 0.03); AddScreen(b, TEX.BoardDoodle, 1.9, 1.1, 0, 1.5, dz + 0.03); return g; },
  cable() { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const c = AddBox(g, 0.3, 0.03, 0.03, PALETTE.black, -0.6 + i * 0.28, 0.015, Math.sin(i) * 0.1); c.rotation.y = Math.sin(i * 2) * 0.4; }
    const [, b] = SwapGroups(g); for (let i = 0; i < 5; i++) { const s = Place(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 4), MatGlow(PALETTE.yellow)), b, Rand(-0.3, 0.3), 0.2, Rand(-0.2, 0.2)); s.rotation.z = Rand(-1, 1); } return g; },
  shredder() { const g = new THREE.Group(); AddBox(g, 0.5, 0.65, 0.4, 0x5a6b7a, 0, 0.325, 0); AddBox(g, 0.4, 0.04, 0.05, PALETTE.black, 0, 0.66, 0); return g; },
  copybutton() { const g = new THREE.Group(); AddBox(g, 0.35, 0.05, 0.22, 0x2d3a48, 0, 0.025, 0); AddBox(g, 0.08, 0.03, 0.08, 0x5fd38d, 0.08, 0.06, 0); return g; },
  wig() { const g = new THREE.Group(); AddSphere(g, 0.2, 0x3b2a1e, 0, 0.04, 0, 1, 0.4, 1.1); AddSphere(g, 0.08, 0x3b2a1e, 0, 0.12, -0.05); return g; },
  // ---- 豪邸 ----
  champagne() { const g = new THREE.Group(); const glass = new THREE.MeshToonMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.85 });
    [[3, 0], [2, 0.18], [1, 0.36]].forEach(([n, y]) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { AddCone(g, 0.06, 0.12, glass, (i - (n - 1) / 2) * 0.13, y + 0.12, (j - (n - 1) / 2) * 0.13, 10).rotation.x = Math.PI; AddCyl(g, 0.01, 0.01, 0.06, glass, (i - (n - 1) / 2) * 0.13, y + 0.03, (j - (n - 1) / 2) * 0.13); } }); return g; },
  weddingcake() { const g = new THREE.Group(); AddCyl(g, 0.32, 0.32, 0.03, PALETTE.gold, 0, 0.015, 0); [[0.28, 0.2], [0.2, 0.18], [0.12, 0.16]].reduce((y, [r, h]) => { AddCyl(g, r, r, h, PALETTE.white, 0, y + h / 2, 0); AddTorus(g, r, 0.02, 0xffb3c7, 0, y + h * 0.2, 0).rotation.x = Math.PI / 2; return y + h; }, 0.03); AddSphere(g, 0.05, PALETTE.red, 0, 0.62, 0); return g; },
  luxvase() { const g = new THREE.Group(); AddSphere(g, 0.2, 0x1f4fa8, 0, 0.25, 0, 1, 1.3, 1); AddCyl(g, 0.08, 0.12, 0.2, 0x1f4fa8, 0, 0.55, 0); AddTorus(g, 0.2, 0.02, PALETTE.gold, 0, 0.25, 0).rotation.x = Math.PI / 2; AddTorus(g, 0.09, 0.02, PALETTE.gold, 0, 0.65, 0).rotation.x = Math.PI / 2; return g; },
  wineglass() { const g = new THREE.Group(); AddCyl(g, 0.06, 0.06, 0.01, 0xddeeff, 0, 0.005, 0); AddCyl(g, 0.01, 0.01, 0.14, 0xddeeff, 0, 0.08, 0); AddSphere(g, 0.07, 0x8a1030, 0, 0.2, 0, 1, 1.1, 1); return g; },
  candle() { const g = new THREE.Group(); AddCyl(g, 0.08, 0.1, 0.05, PALETTE.gold, 0, 0.025, 0); AddCyl(g, 0.02, 0.02, 0.3, PALETTE.gold, 0, 0.2, 0); AddBox(g, 0.34, 0.03, 0.03, PALETTE.gold, 0, 0.33, 0); for (const x of [-0.16, 0, 0.16]) { AddCyl(g, 0.025, 0.025, 0.14, PALETTE.white, x, 0.42, 0); Place(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 6), MatGlow(0xffb020)), g, x, 0.53, 0); } return g; },
  portrait(dz = -0.55) { const g = new THREE.Group(); const p = NewGroup(g, 0, 1.9, dz); AddBox(p, 1.0, 1.25, 0.08, PALETTE.gold, 0, 0, 0); AddScreen(p, TEX.Portrait, 0.8, 1.0, 0, 0, 0.05);
    const [, b] = SwapGroups(g); AddMarks(b, -0.15, 1.7, dz + 0.07, 'z', 0x2a1a10); return g; },
  chicken() { const g = new THREE.Group(); AddCyl(g, 0.26, 0.22, 0.03, PALETTE.white, 0, 0.015, 0); const [a, b] = SwapGroups(g);
    AddSphere(a, 0.17, 0xb8692e, 0, 0.12, 0, 1.2, 0.8, 1); for (const s of [-1, 1]) { AddCyl(a, 0.02, 0.02, 0.14, PALETTE.white, 0.15 * s, 0.14, 0.12).rotation.x = 1; }
    for (let i = 0; i < 4; i++) AddCyl(b, 0.015, 0.015, 0.2, PALETTE.white, -0.08 + i * 0.05, 0.05, 0).rotation.z = Math.PI / 2 + i * 0.3; return g; },
  ring() { const g = new THREE.Group(); AddTorus(g, 0.05, 0.012, PALETTE.gold, 0, 0.06, 0); AddOcta(g, 0.035, 0xbfe8ff, 0, 0.12, 0); return g; },
};
