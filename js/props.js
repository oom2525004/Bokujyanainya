'use strict';
// =====================================================================
// props.js : 家具ビルダーと、いたずら対象の見た目（メーカー）
// =====================================================================

const PALETTE = {
  wood: 0xa8683c, woodLight: 0xc98a52, woodDark: 0x6b3e22, white: 0xffffff, cream: 0xf4f0e8, ink: 0x3b1f2b,
  gold: 0xf2c94c, pink: 0xff4f8b, yellow: 0xffd23f, blue: 0x4a6fd1, green: 0x3fae5a, red: 0xe0303a, gray: 0x9aa3ad, black: 0x26242a,
};

// ===================== ステージ6〜10用のテクスチャ =====================
Object.assign(TEX, {
  Chalk: CanvasTex(320, 150, (g, w, h) => { g.fillStyle = '#2f5a45'; g.fillRect(0, 0, w, h); DrawLines(g, ['きょうの日直：たなか', '宿題：漢字ドリル p.24', '3月の目標 ろうかを走らない'], '#f4f0e8', '20px sans-serif', 16, 38, 36); }),
  ChalkPaw: CanvasTex(320, 150, (g, w, h) => { g.fillStyle = '#2f5a45'; g.fillRect(0, 0, w, h); DrawLines(g, ['きょうの日直：ねこ'], '#f4f0e8', '20px sans-serif', 16, 38, 36);
    g.fillStyle = '#f4f0e8'; for (let i = 0; i < 7; i++) { const x = 40 + i * 40, y = 120 - (i % 2) * 34; g.beginPath(); g.ellipse(x, y, 9, 8, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-9, -11], [-3, -15], [3, -15], [9, -11]]) { g.beginPath(); g.arc(x + dx, y + dy, 3.4, 0, 7); g.fill(); } } }),
  Starry: CanvasTex(200, 160, (g, w, h) => { g.fillStyle = '#1f3a7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8fb4ff'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(30 + i * 30, 50 + (i % 2) * 14, 16, 0.2, 4.4); g.stroke(); }
    g.fillStyle = '#ffe066'; for (const [x, y, r] of [[160, 30, 16], [40, 26, 7], [100, 20, 6], [70, 70, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#1a1a2a'; g.beginPath(); g.moveTo(20, 160); g.lineTo(34, 40); g.lineTo(48, 160); g.fill(); g.fillStyle = '#2a4a2a'; g.fillRect(0, 130, w, 30); }),
  Cue: CanvasTex(200, 140, (g, w, h) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h); DrawLines(g, ['えがおで！', 'あと30秒', 'CMいきます'], '#e0245e', 'bold 26px sans-serif', 14, 40, 40); }),
  CueDoodle: CanvasTex(200, 140, (g, w, h) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h); DrawLines(g, ['ニャー', 'ごはん', 'まだ？'], '#3b1f2b', 'bold 30px sans-serif', 14, 42, 42); g.strokeStyle = '#3b1f2b'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(120 + i * 18, 20); g.lineTo(110 + i * 18, 130); g.stroke(); } }),
  CamNews: CanvasTex(160, 110, (g, w, h) => { g.fillStyle = '#2a4cc9'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd2b0'; g.beginPath(); g.arc(80, 50, 20, 0, 7); g.fill(); g.fillStyle = '#2a2a3a'; g.fillRect(55, 70, 50, 40); g.fillStyle = '#e0245e'; g.fillRect(0, 88, w, 22); DrawLines(g, ['LIVE ニュース'], '#fff', 'bold 14px sans-serif', 8, 104, 0); }),
  CamCat: CanvasTex(160, 110, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a066'; g.beginPath(); g.arc(80, 58, 38, 0, 7); g.fill(); g.beginPath(); g.moveTo(46, 40); g.lineTo(52, 6); g.lineTo(74, 26); g.moveTo(114, 40); g.lineTo(108, 6); g.lineTo(86, 26); g.fill();
    g.fillStyle = '#3b1f2b'; g.beginPath(); g.arc(66, 54, 6, 0, 7); g.arc(94, 54, 6, 0, 7); g.fill(); g.fillStyle = '#e0245e'; g.fillRect(0, 88, w, 22); DrawLines(g, ['LIVE ねこ速報'], '#fff', 'bold 14px sans-serif', 8, 104, 0); }),
});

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
  // ---- 追加家具 ----
  bed(r, f, cols) { // 頭側は -x
    const x0 = f.x - f.w / 2;
    AddBox(r, f.w, 0.28, f.d, f.color || PALETTE.woodLight, f.x, 0.14, f.z);
    AddBox(r, f.w - 0.08, 0.16, f.d - 0.08, PALETTE.white, f.x, 0.36, f.z);
    AddBox(r, f.w * 0.62, 0.05, f.d - 0.02, f.blanket || 0x8fd3ff, f.x + f.w * 0.19, 0.46, f.z);
    AddBox(r, 0.14, 0.95, f.d + 0.06, f.color || PALETTE.woodLight, x0 - 0.04, 0.475, f.z);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h); AddCollider(cols, x0 - 0.04, f.z, 0.14, f.d + 0.06, 0.95);
  },
  tvboard(r, f, cols) { // テレビは -x 向き
    AddBox(r, f.w, f.h, f.d, f.color || PALETTE.woodDark, f.x, f.h / 2, f.z);
    for (const s of [-1, 1]) AddBox(r, 0.03, f.h * 0.5, f.d * 0.4, PALETTE.ink, f.x - f.w / 2 - 0.01, f.h * 0.5, f.z + s * f.d * 0.22);
    const tz = f.z + f.d * 0.18;
    AddBox(r, 0.25, 0.04, 0.4, PALETTE.ink, f.x + 0.1, f.h + 0.02, tz); AddBox(r, 0.06, 0.25, 0.06, PALETTE.ink, f.x + 0.1, f.h + 0.14, tz);
    AddBox(r, 0.08, 0.72, 1.25, PALETTE.ink, f.x + 0.1, f.h + 0.6, tz);
    AddBox(r, 0.01, 0.62, 1.15, 0x2a4a7a, f.x + 0.055, f.h + 0.6, tz);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h); AddCollider(cols, f.x + 0.1, tz, 0.2, 1.25, f.h + 0.96);
  },
  lowshelf(r, f, cols) { // 正面は +z。本が並ぶ低い棚
    AddBox(r, f.w, f.h, f.d, f.color || PALETTE.wood, f.x, f.h / 2, f.z);
    AddBox(r, f.w + 0.04, 0.05, f.d + 0.04, f.top || PALETTE.woodDark, f.x, f.h, f.z);
    const cs = [0xff8fb1, 0x8fd3ff, PALETTE.yellow, 0x5fd38d, 0xc9a0ff, PALETTE.white];
    const rows = f.rows || 2;
    for (const [row, y] of Array.from({ length: rows }, (_, k) => [k, f.h * (k + 0.62) / (rows + 0.3)])) {
      let x = f.x - f.w / 2 + 0.12;
      for (let i = 0; x < f.x + f.w / 2 - 0.16; i++) { const bw = 0.07 + ((i * 7 + row * 3) % 4) * 0.025, bh = f.h / rows * (0.56 + ((i + row) % 3) * 0.08); AddBox(r, bw, bh, 0.05, cs[(i + row * 2) % cs.length], x + bw / 2, y, f.z + f.d / 2 + 0.01); x += bw + 0.015; }
    }
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  crt(r, f, cols) { // ブラウン管テレビ（画面は +x 向き）
    const sh = 0.32;
    AddBox(r, f.w, sh, f.d, PALETTE.woodDark, f.x, sh / 2, f.z);
    AddBox(r, f.w * 0.78, f.h - sh, f.d * 0.9, 0xd8cdb4, f.x - 0.04, sh + (f.h - sh) / 2, f.z);
    AddBox(r, 0.02, (f.h - sh) * 0.7, f.d * 0.66, 0x24324a, f.x - 0.04 + f.w * 0.39 + 0.01, sh + (f.h - sh) * 0.52, f.z - 0.06);
    for (const s of [0, 1]) AddCyl(r, 0.025, 0.025, 0.06, PALETTE.ink, f.x - 0.04 + f.w * 0.39 + 0.02, sh + 0.2 + s * 0.12, f.z + f.d * 0.36).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const a = AddCyl(r, 0.012, 0.012, 0.6, 0x9aa3ad, f.x - 0.15, f.h + 0.26, f.z + s * 0.14); a.rotation.x = s * 0.5; }
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  andon(r, f, cols) { // 行灯
    AddBox(r, 0.5, 0.06, 0.5, PALETTE.woodDark, f.x, 0.03, f.z);
    Place(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.42), MatGlow(0xfff1c0, 0.92)), r, f.x, 0.46, f.z);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) AddBox(r, 0.04, 0.82, 0.04, PALETTE.woodDark, f.x + sx * 0.22, 0.45, f.z + sz * 0.22);
    AddBox(r, 0.5, 0.04, 0.5, PALETTE.woodDark, f.x, 0.84, f.z);
    AddCollider(cols, f.x, f.z, 0.5, 0.5, 0.86);
  },
  kitchenette(r, f, cols) { // 給湯スペース：カウンター＋電子レンジ＋ポット
    FURNITURE_BUILDERS.counter(r, f, cols);
    const y = f.h, x0 = f.x - f.w / 2;
    AddBox(r, 0.62, 0.36, 0.42, PALETTE.white, x0 + 0.45, y + 0.18, f.z - 0.12); AddBox(r, 0.4, 0.26, 0.01, 0x2a2a3a, x0 + 0.4, y + 0.18, f.z + 0.095);
    AddBox(r, 0.08, 0.26, 0.01, 0x9aa3ad, x0 + 0.68, y + 0.18, f.z + 0.095);
    AddCyl(r, 0.11, 0.12, 0.3, 0xff8fb1, x0 + 1.05, y + 0.15, f.z - 0.2); AddBox(r, 0.08, 0.04, 0.06, PALETTE.ink, x0 + 1.05, y + 0.32, f.z - 0.2);
  },
  officechair(r, f) { // 飾りのオフィスチェア（背もたれは face 方向の反対）
    const g = NewGroup(r, f.x, 0, f.z); g.rotation.y = f.rot || 0; BuildOfficeChair(g, f.color);
  },
  // ---- ステージ6〜10の家具 ----
  schooldesk(r, f, cols) { // 学校の机とイス（イスは +z 側）
    AddBox(r, f.w, 0.06, f.d, 0xe8c48a, f.x, f.h - 0.03, f.z); AddBox(r, f.w - 0.1, 0.18, f.d - 0.1, 0x8a949e, f.x, f.h - 0.16, f.z);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) AddBox(r, 0.05, f.h - 0.06, 0.05, 0x8a949e, f.x + sx * (f.w / 2 - 0.06), (f.h - 0.06) / 2, f.z + sz * (f.d / 2 - 0.06));
    const cz = f.z + f.d / 2 + 0.3; AddBox(r, 0.5, 0.05, 0.44, 0xe8c48a, f.x, 0.42, cz); AddBox(r, 0.5, 0.36, 0.05, 0xe8c48a, f.x, 0.68, cz + 0.22);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) AddBox(r, 0.04, 0.42, 0.04, 0x8a949e, f.x + sx * 0.22, 0.21, cz + sz * 0.19);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  locker(r, f, cols) { // ロッカー（扉は +x 向き）
    AddBox(r, f.w, f.h, f.d, f.color || 0x9fb4c8, f.x, f.h / 2, f.z);
    const n = Math.max(1, Math.round(f.d / 0.6));
    const fx = f.x + (f.face || 1) * (f.w / 2 + 0.005);
    for (let i = 0; i <= n; i++) AddBox(r, 0.02, f.h - 0.06, 0.03, PALETTE.ink, fx, f.h / 2, f.z - f.d / 2 + i * f.d / n);
    for (let i = 0; i < n; i++) for (const y of [f.h * 0.3, f.h * 0.75]) AddBox(r, 0.03, 0.04, 0.12, PALETTE.ink, fx, y, f.z - f.d / 2 + (i + 0.5) * f.d / n);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  gondola(r, f, cols) { // コンビニの陳列棚（長い辺は x 方向、両面に商品）
    AddBox(r, f.w, f.h, f.d, 0xe8ecef, f.x, f.h / 2, f.z); AddBox(r, f.w + 0.04, 0.04, f.d + 0.04, 0x9aa3ad, f.x, f.h, f.z);
    const cs = [0xff8fb1, 0x8fd3ff, PALETTE.yellow, 0x5fd38d, 0xff9a1f, PALETTE.white, 0xc9a0ff, PALETTE.red];
    for (const s of [-1, 1]) for (let row = 0; row < 3; row++) {
      AddBox(r, f.w, 0.03, 0.06, 0x9aa3ad, f.x, f.h * (row + 0.15) / 3.1, f.z + s * (f.d / 2 + 0.02));
      for (let i = 0, x = f.x - f.w / 2 + 0.1; x < f.x + f.w / 2 - 0.16; i++) { const bw = 0.12 + ((i * 5 + row) % 3) * 0.04, bh = 0.14 + ((i + row * 2) % 3) * 0.05; AddBox(r, bw, bh, 0.08, cs[(i * 3 + row + (s > 0 ? 1 : 0)) % cs.length], x + bw / 2, f.h * (row + 0.15) / 3.1 + bh / 2 + 0.02, f.z + s * (f.d / 2 + 0.02)); x += bw + 0.03; }
    }
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  fridge(r, f, cols) { // 飲み物の冷蔵ケース（正面は +z）
    AddBox(r, f.w, f.h, f.d, 0xdde2e6, f.x, f.h / 2, f.z);
    const n = Math.max(1, Math.round(f.w / 1.1)), dw = f.w / n, cs = [0x5fd38d, 0xff9a1f, 0x8fd3ff, PALETTE.red, PALETTE.yellow, 0x6b3e22];
    for (let i = 0; i < n; i++) {
      const cx = f.x - f.w / 2 + (i + 0.5) * dw;
      Place(new THREE.Mesh(new THREE.BoxGeometry(dw - 0.1, f.h - 0.3, 0.02), MatGlow(0xd8f4ff, 0.5)), r, cx, f.h / 2 + 0.05, f.z + f.d / 2 + 0.02);
      for (let row = 0; row < 4; row++) for (let k = 0; k < 4; k++) AddCyl(r, 0.06, 0.06, 0.26, cs[(i + row + k) % cs.length], cx - dw / 2 + 0.18 + k * (dw - 0.3) / 3, 0.3 + row * 0.42, f.z + f.d / 2 - 0.12, 8);
      AddBox(r, 0.04, 0.5, 0.04, 0x9aa3ad, cx + dw / 2 - 0.12, f.h / 2, f.z + f.d / 2 + 0.05);
    }
    AddBox(r, f.w, 0.18, f.d + 0.04, 0x2a4cc9, f.x, f.h + 0.09, f.z);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
  decor(r, f, cols) { // MAKERS の見た目を飾りとして置く（col: [w, d, h] で当たり判定）
    const g = MAKERS[f.make[0]](...f.make.slice(1)); g.position.set(f.x, f.y || 0, f.z); g.rotation.y = f.rot || 0; g.scale.setScalar(f.scale || 1);
    g.traverse(o => { o.castShadow = o.receiveShadow = !!o.isMesh; }); r.add(g);
    if (g.userData.b) g.userData.b.visible = false;
    if (f.col) AddCollider(cols, f.x, f.z, f.col[0], f.col[1], f.col[2]);
  },
  wallscreens(r, f, cols, st) { // 奥の壁のモニター群
    const z = -st.hz - 0.17, cs = f.colors || [0x2a4cc9, 0xff4f8b, 0x5fd38d, 0xffd23f, 0x8fd3ff, 0xc9a0ff];
    AddBox(r, f.w + 0.2, f.h + 0.2, 0.06, PALETTE.ink, f.x, f.y, z);
    const nx = f.nx || 3, ny = f.ny || 2, sw = f.w / nx, sh = f.h / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) Place(new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.08, sh - 0.08), MatGlow(cs[(i + j * nx) % cs.length], 0.92)), r, f.x - f.w / 2 + (i + 0.5) * sw, f.y - f.h / 2 + (j + 0.5) * sh, z + 0.04);
  },
  bench(r, f, cols) {
    AddBox(r, f.w, 0.08, f.d, f.color || PALETTE.woodLight, f.x, f.h - 0.04, f.z);
    for (const s of [-1, 1]) AddBox(r, 0.08, f.h - 0.08, f.d - 0.06, f.leg || PALETTE.ink, f.x + s * (f.w / 2 - 0.1), (f.h - 0.08) / 2, f.z);
    AddCollider(cols, f.x, f.z, f.w, f.d, f.h);
  },
};



// オフィスチェア（背もたれは +z 側）
function BuildOfficeChair(g, color = 0x3a4a6a) {
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, l = AddBox(g, 0.05, 0.04, 0.34, PALETTE.ink, Math.sin(a) * 0.16, 0.06, Math.cos(a) * 0.16); l.rotation.y = a; AddSphere(g, 0.035, PALETTE.ink, Math.sin(a) * 0.32, 0.035, Math.cos(a) * 0.32); }
  AddCyl(g, 0.035, 0.035, 0.36, 0x9aa3ad, 0, 0.26, 0);
  AddBox(g, 0.5, 0.09, 0.48, color, 0, 0.47, 0);
  AddBox(g, 0.46, 0.55, 0.08, color, 0, 0.8, 0.22);
  for (const s of [-1, 1]) AddBox(g, 0.05, 0.05, 0.3, PALETTE.ink, s * 0.27, 0.62, 0.02);
}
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
  // ---- 追加いたずら ----
  pillow() { const g = new THREE.Group(); const [a, b] = SwapGroups(g); AddSphere(a, 0.3, PALETTE.white, 0, 0.1, 0, 0.8, 0.32, 1.25); AddSphere(a, 0.08, 0xffd2e0, 0.1, 0.15, 0.2, 1, 0.3, 1);
    AddSphere(b, 0.3, PALETTE.white, 0, 0.05, 0, 0.8, 0.14, 1.25); AddBox(b, 0.02, 0.01, 0.3, 0xffb3c7, 0.05, 0.1, 0).rotation.y = 0.4; for (let i = 0; i < 6; i++) AddSphere(b, 0.05, PALETTE.white, Math.cos(i * 1.1) * 0.3, 0.12 + (i % 2) * 0.05, Math.sin(i * 1.1) * 0.35, 1, 0.4, 1.6); return g; },
  controller() { const g = new THREE.Group(); AddBox(g, 0.2, 0.05, 0.32, 0x3a3a4a, 0, 0.03, 0); for (const s of [-1, 1]) AddSphere(g, 0.07, 0x3a3a4a, 0.04, 0.03, s * 0.15, 1.2, 0.6, 1); AddSphere(g, 0.025, PALETTE.red, -0.03, 0.065, -0.08); AddSphere(g, 0.025, 0x5fd38d, 0.03, 0.065, -0.1); AddBox(g, 0.05, 0.02, 0.1, PALETTE.white, 0, 0.065, 0.1); AddBox(g, 0.1, 0.02, 0.05, PALETTE.white, 0, 0.065, 0.1); return g; },
  laundry() { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'x'; g.userData.tiltAngle = -1.4;
    AddCyl(t, 0.34, 0.28, 0.42, 0xd9b07a, 0, 0.21, 0, 12); AddTorus(t, 0.34, 0.03, 0xc08a50, 0, 0.42, 0).rotation.x = Math.PI / 2;
    [[0xff8fb1, -0.1, 0.05], [0x8fd3ff, 0.12, -0.05], [PALETTE.yellow, 0, 0.14], [PALETTE.white, 0.05, -0.15]].forEach(([c, x, z]) => AddSphere(t, 0.14, c, x, 0.44, z, 1.2, 0.5, 1)); return g; },
  pudding() { const g = new THREE.Group(); AddCyl(g, 0.17, 0.15, 0.02, PALETTE.white, 0, 0.01, 0); AddCyl(g, 0.08, 0.12, 0.16, 0xffd86a, 0, 0.1, 0); AddCyl(g, 0.08, 0.08, 0.03, 0x8a4a1a, 0, 0.19, 0); AddSphere(g, 0.05, PALETTE.white, 0, 0.22, 0, 1, 0.6, 1); AddSphere(g, 0.03, PALETTE.red, 0, 0.26, 0); return g; },
  snackjar() { const g = new THREE.Group(); Place(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 18), new THREE.MeshToonMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.55 })), g, 0, 0.15, 0);
    for (let i = 0; i < 9; i++) AddSphere(g, 0.04, i % 2 ? 0xb5763a : 0x8a5a2a, Math.cos(i * 2.1) * 0.06, 0.05 + (i % 3) * 0.05, Math.sin(i * 2.1) * 0.06); AddCyl(g, 0.14, 0.14, 0.05, PALETTE.red, 0, 0.32, 0); AddBox(g, 0.12, 0.08, 0.01, PALETTE.white, 0, 0.16, 0.13); return g; },
  toybox() { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'x'; g.userData.tiltAngle = -1.3;
    AddBox(t, 0.7, 0.4, 0.5, 0x8fd3ff, 0, 0.2, 0); AddBox(t, 0.72, 0.06, 0.52, PALETTE.white, 0, 0.4, 0); AddSphere(t, 0.09, PALETTE.yellow, -0.15, 0.48, 0); AddSphere(t, 0.08, 0xff8fb1, 0.12, 0.47, 0.08);
    AddSphere(t, 0.07, 0x9aa3ad, 0.12, 0.47, -0.1, 1.5, 0.8, 1); AddCyl(t, 0.01, 0.01, 0.4, PALETTE.woodLight, -0.25, 0.55, -0.1).rotation.z = 0.5; AddSphere(t, 0.05, 0xff6fa8, -0.35, 0.72, -0.1, 1, 1.6, 1); return g; },
  newspaper() { const g = new THREE.Group(); const [a, b] = SwapGroups(g);
    AddBox(a, 0.9, 0.012, 0.62, 0xf0ece0, 0, 0.006, 0); for (let i = 0; i < 5; i++) AddBox(a, 0.34, 0.004, 0.03, 0x8a8a8a, -0.2, 0.014, -0.2 + i * 0.1); AddBox(a, 0.3, 0.004, 0.22, 0x9aa3ad, 0.22, 0.014, -0.1);
    for (let i = 0; i < 9; i++) { const s = AddBox(b, 0.22 + (i % 3) * 0.06, 0.012, 0.14, i % 2 ? 0xf0ece0 : 0xe4dfd0, Math.cos(i * 1.7) * 0.45, 0.006 + i * 0.002, Math.sin(i * 1.7) * 0.4); s.rotation.y = i * 0.9; }
    AddSphere(b, 0.1, 0xf0ece0, 0.1, 0.07, 0.05, 1, 0.8, 1); return g; },
  warmfur(c = 0xd9a066) { const g = new THREE.Group(); const [, b] = SwapGroups(g); AddSphere(b, 0.26, c, 0, 0.01, 0, 1.3, 0.05, 1); for (let i = 0; i < 6; i++) AddBox(b, 0.12, 0.01, 0.02, c, Math.cos(i) * 0.28, 0.02, Math.sin(i * 1.3) * 0.25).rotation.y = i; return g; },
  cupnoodle() { const g = new THREE.Group(); AddCyl(g, 0.12, 0.09, 0.22, PALETTE.white, 0, 0.11, 0); AddCyl(g, 0.121, 0.112, 0.06, PALETTE.red, 0, 0.13, 0); AddCyl(g, 0.125, 0.125, 0.01, 0xf2c94c, 0, 0.225, 0); AddCyl(g, 0.006, 0.006, 0.2, 0xd9a066, 0.05, 0.3, 0).rotation.z = 0.4; AddCyl(g, 0.006, 0.006, 0.2, 0xd9a066, 0.07, 0.3, 0.02).rotation.z = 0.45; return g; },
  spinchair(color = 0x3a4a6a) { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'z'; g.userData.tiltAngle = 1.35; BuildOfficeChair(t, color); return g; },
  armor() { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'z'; g.userData.tiltAngle = -1.45; const s = 0xb8c0c8, d = 0x7a8590;
    AddBox(t, 0.55, 0.08, 0.45, PALETTE.woodDark, 0, 0.04, 0); for (const z of [-0.1, 0.1]) { AddBox(t, 0.14, 0.62, 0.14, s, 0, 0.4, z); AddBox(t, 0.18, 0.08, 0.2, d, 0.03, 0.12, z); }
    AddBox(t, 0.3, 0.5, 0.42, s, 0, 0.95, 0); AddBox(t, 0.31, 0.06, 0.43, d, 0, 0.75, 0); for (const z of [-0.27, 0.27]) { AddSphere(t, 0.1, d, 0, 1.17, z); AddBox(t, 0.1, 0.4, 0.1, s, 0, 0.92, z * 1.05); }
    AddSphere(t, 0.15, s, 0, 1.38, 0, 1, 1.1, 1); AddBox(t, 0.02, 0.04, 0.18, PALETTE.ink, 0.14, 1.38, 0); AddCone(t, 0.06, 0.28, PALETTE.red, 0, 1.6, 0, 8);
    AddBox(t, 0.04, 0.9, 0.04, 0xdfe4e8, 0.12, 0.85, 0.35); AddBox(t, 0.06, 0.04, 0.2, PALETTE.gold, 0.12, 1.15, 0.35); return g; },
  macaron() { const g = new THREE.Group(); AddCyl(g, 0.2, 0.2, 0.02, PALETTE.gold, 0, 0.01, 0); AddCyl(g, 0.015, 0.015, 0.4, PALETTE.gold, 0, 0.2, 0); AddCyl(g, 0.13, 0.13, 0.015, PALETTE.gold, 0, 0.22, 0);
    const cs = [0xff8fb1, 0x8fd3ff, 0xfff1a0, 0xb7f0c0, 0xd9b0ff]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; AddSphere(g, 0.05, cs[i % 5], Math.cos(a) * 0.13, 0.05, Math.sin(a) * 0.13, 1, 0.65, 1); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; AddSphere(g, 0.045, cs[(i + 2) % 5], Math.cos(a) * 0.08, 0.255, Math.sin(a) * 0.08, 1, 0.65, 1); } AddSphere(g, 0.04, PALETTE.red, 0, 0.42, 0); return g; },
  // ---- ステージ6〜10のいたずら ----
  wallboard(ta, tb, w = 2.4, h = 1.1, y = 1.55, dz = -0.9, frame = PALETTE.woodDark) { const g = new THREE.Group(); const p = NewGroup(g, 0, y, dz); AddBox(p, w + 0.14, h + 0.14, 0.06, frame, 0, 0, 0); AddBox(p, w * 0.5, 0.05, 0.12, frame, 0, -h / 2 - 0.08, 0.06);
    const [a, b] = SwapGroups(g); AddScreen(a, TEX[ta], w, h, 0, y, dz + 0.04); AddScreen(b, TEX[tb], w, h, 0, y, dz + 0.04); return g; },
  globe() { const g = new THREE.Group(); AddCyl(g, 0.1, 0.12, 0.04, PALETTE.woodDark, 0, 0.02, 0); AddCyl(g, 0.015, 0.015, 0.16, PALETTE.gold, 0, 0.1, 0); AddSphere(g, 0.14, 0x4a8ad1, 0, 0.32, 0);
    for (let i = 0; i < 4; i++) AddSphere(g, 0.06, 0x5fd38d, Math.cos(i * 1.7) * 0.1, 0.32 + Math.sin(i * 2.3) * 0.08, Math.sin(i * 1.7) * 0.1, 1, 0.7, 0.5); AddTorus(g, 0.17, 0.008, PALETTE.gold, 0, 0.32, 0).rotation.y = 0.4; return g; },
  fudebako(c = 0x4a6fd1) { const g = new THREE.Group(); AddBox(g, 0.4, 0.07, 0.14, c, 0, 0.035, 0); AddBox(g, 0.36, 0.01, 0.12, PALETTE.white, 0, 0.075, 0); [PALETTE.red, PALETTE.yellow, 0x5fd38d].forEach((k, i) => AddCyl(g, 0.012, 0.012, 0.3, k, -0.05 + i * 0.04, 0.09, 0.03).rotation.z = Math.PI / 2); AddBox(g, 0.07, 0.035, 0.035, PALETTE.white, 0.12, 0.095, -0.03); return g; },
  testpaper() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) AddBox(g, 0.42, 0.012, 0.3, PALETTE.white, Math.sin(i) * 0.02, 0.006 + i * 0.012, Math.cos(i) * 0.02).rotation.y = i * 0.06; const [a, b] = SwapGroups(g);
    AddBox(a, 0.3, 0.004, 0.02, 0x8a8a8a, 0, 0.056, -0.06); AddBox(a, 0.08, 0.004, 0.08, PALETTE.red, 0.13, 0.056, 0.08);
    for (let i = 0; i < 5; i++) { const x = -0.15 + i * 0.075, z = (i % 2) * 0.08 - 0.04; AddSphere(b, 0.025, 0x3b1f2b, x, 0.056, z, 1, 0.1, 0.9); for (let k = 0; k < 3; k++) AddSphere(b, 0.01, 0x3b1f2b, x - 0.02 + k * 0.02, 0.056, z - 0.03, 1, 0.1, 1); } return g; },
  cleaner() { const g = new THREE.Group(); AddBox(g, 0.42, 0.3, 0.3, 0xe0e4e8, 0, 0.15, 0); AddBox(g, 0.3, 0.04, 0.08, PALETTE.ink, 0, 0.31, 0); AddBox(g, 0.26, 0.06, 0.1, 0x2a4cc9, 0, 0.38, 0); AddBox(g, 0.26, 0.03, 0.1, PALETTE.white, 0, 0.345, 0); AddSphere(g, 0.03, PALETTE.red, 0.15, 0.2, 0.15); return g; },
  shoe(c = 0x4a6fd1) { const g = new THREE.Group(); AddBox(g, 0.13, 0.08, 0.3, PALETTE.white, 0, 0.04, 0); AddBox(g, 0.135, 0.05, 0.1, c, 0, 0.06, 0.11); AddBox(g, 0.1, 0.03, 0.12, c, 0, 0.09, -0.03); return g; },
  eggs() { const g = new THREE.Group(); AddBox(g, 0.36, 0.06, 0.2, 0xdde2e6, 0, 0.03, 0); for (let i = 0; i < 5; i++) for (const z of [-0.05, 0.05]) AddSphere(g, 0.035, 0xfff1de, -0.14 + i * 0.07, 0.08, z, 1, 1.25, 1); return g; },
  bottles() { const g = new THREE.Group(); [[0x5fd38d, -0.12], [0xff9a1f, 0], [0x8fd3ff, 0.12]].forEach(([c, x]) => { AddCyl(g, 0.05, 0.05, 0.24, 0xdff6ff, x, 0.12, 0); AddCyl(g, 0.051, 0.051, 0.07, c, x, 0.13, 0); AddCyl(g, 0.02, 0.03, 0.05, 0xdff6ff, x, 0.265, 0); AddCyl(g, 0.022, 0.022, 0.02, c, x, 0.3, 0); }); return g; },
  oden() { const g = new THREE.Group(); AddBox(g, 0.5, 0.14, 0.36, 0x9aa3ad, 0, 0.07, 0); AddBox(g, 0.46, 0.02, 0.32, 0xd9a066, 0, 0.13, 0); AddSphere(g, 0.06, PALETTE.white, -0.12, 0.15, 0, 1, 1.2, 1); AddBox(g, 0.1, 0.06, 0.1, 0xf2d98a, 0.05, 0.15, 0.06); AddCone(g, 0.06, 0.12, 0x7a5a4a, 0.14, 0.17, -0.06, 3);
    for (let i = 0; i < 3; i++) AddCyl(g, 0.006, 0.006, 0.24, 0xe8c48a, -0.12 + i * 0.13, 0.24, 0.02 * i).rotation.z = 0.2; return g; },
  karaage() { const g = new THREE.Group(); Place(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.36), new THREE.MeshToonMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.45 })), g, 0, 0.2, 0); AddBox(g, 0.62, 0.03, 0.38, PALETTE.red, 0, 0.02, 0); AddBox(g, 0.62, 0.03, 0.38, PALETTE.red, 0, 0.39, 0);
    const [a, b] = SwapGroups(g); for (let i = 0; i < 6; i++) AddSphere(a, 0.06, 0xd98a2a, -0.18 + (i % 3) * 0.16, 0.09 + Math.floor(i / 3) * 0.1, (i % 2) * 0.06 - 0.03, 1.1, 0.85, 1); AddBox(b, 0.08, 0.01, 0.12, PALETTE.white, 0.1, 0.045, 0); AddSphere(b, 0.02, 0xd98a2a, -0.1, 0.05, 0.05); return g; },
  bell() { const g = new THREE.Group(); AddCyl(g, 0.1, 0.11, 0.03, PALETTE.ink, 0, 0.015, 0); AddSphere(g, 0.08, PALETTE.gold, 0, 0.04, 0, 1, 0.8, 1); AddCyl(g, 0.012, 0.012, 0.05, PALETTE.gold, 0, 0.12, 0); AddSphere(g, 0.02, PALETTE.gold, 0, 0.15, 0); return g; },
  foodbag() { const g = new THREE.Group(); const [a, b] = SwapGroups(g); AddBox(a, 0.42, 0.55, 0.2, 0xff9a1f, 0, 0.275, 0); AddBox(a, 0.43, 0.06, 0.21, PALETTE.ink, 0, 0.56, 0); AddSphere(a, 0.09, PALETTE.white, 0, 0.32, 0.105, 1, 1, 0.1);
    AddBox(b, 0.42, 0.22, 0.2, 0xff9a1f, 0, 0.11, 0); const f = AddBox(b, 0.42, 0.04, 0.5, 0xff9a1f, 0, 0.02, 0.3); f.rotation.x = 0.1; return g; },
  churu(c = 0xff6fa8) { const g = new THREE.Group(); AddBox(g, 0.06, 0.03, 0.3, c, 0, 0.02, 0); AddBox(g, 0.08, 0.032, 0.04, PALETTE.white, 0, 0.02, -0.13); AddBox(g, 0.05, 0.031, 0.1, PALETTE.white, 0, 0.022, 0.05); return g; },
  bookstack() { const g = new THREE.Group(); [[0x8a1f3d, 0.4], [0x2d4f8a, 0.36], [0x3fae5a, 0.38], [0xd9a066, 0.32]].forEach(([c, w], i) => { const b = AddBox(g, w, 0.07, 0.28, c, 0, 0.035 + i * 0.07, 0); b.rotation.y = (i % 2 ? 1 : -1) * 0.12; AddBox(g, w - 0.02, 0.05, 0.005, 0xfff6e6, 0, 0.035 + i * 0.07, 0.14).rotation.y = b.rotation.y; }); return g; },
  lamp() { const g = new THREE.Group(); AddCyl(g, 0.1, 0.12, 0.03, PALETTE.gold, 0, 0.015, 0); AddCyl(g, 0.015, 0.015, 0.3, PALETTE.gold, 0, 0.17, 0); const s = AddCyl(g, 0.05, 0.05, 0.36, 0x2d7a4a, 0, 0.34, 0.04, 12); s.rotation.z = Math.PI / 2; s.scale.set(1, 1, 0.7);
    Place(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.05), MatGlow(0xfff1a0)), g, 0, 0.3, 0.05); return g; },
  inkbottle() { const g = new THREE.Group(); AddBox(g, 0.12, 0.1, 0.12, 0x1a2a5a, 0, 0.05, 0); AddCyl(g, 0.04, 0.04, 0.04, PALETTE.ink, 0, 0.12, 0); AddCyl(g, 0.006, 0.01, 0.24, PALETTE.white, 0.03, 0.2, 0).rotation.z = -0.3; return g; },
  shelfbooks() { const g = new THREE.Group(); const [, b] = SwapGroups(g); const cs = [0x8a1f3d, 0x2d4f8a, 0x3fae5a, 0xd9a066, 0x6a3a8a, 0xff8fb1];
    for (let i = 0; i < 12; i++) { const k = AddBox(b, 0.26, 0.06, 0.2, cs[i % cs.length], Math.cos(i * 2.4) * (0.2 + i * 0.05), 0.03 + (i % 3) * 0.06, Math.sin(i * 2.4) * (0.2 + i * 0.04) + 0.3); k.rotation.y = i * 0.7; k.rotation.z = (i % 4 === 0) ? 0.4 : 0; } return g; },
  openbook() { const g = new THREE.Group(); for (const s of [-1, 1]) { const pg = AddBox(g, 0.26, 0.03, 0.34, 0xfff6e6, s * 0.135, 0.02, 0); pg.rotation.z = -s * 0.08; } AddBox(g, 0.56, 0.015, 0.36, 0x8a1f3d, 0, 0.006, 0);
    const [a, b] = SwapGroups(g); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) AddBox(a, 0.18, 0.004, 0.012, 0x8a8a8a, s * 0.135, 0.04, -0.11 + i * 0.05);
    AddSphere(b, 0.2, 0xd9a066, 0, 0.04, 0, 1.3, 0.08, 0.9); for (let i = 0; i < 3; i++) { const t = AddBox(b, 0.12, 0.01, 0.08, 0xfff6e6, 0.3 + i * 0.05, 0.02, -0.1 + i * 0.1); t.rotation.y = i; } return g; },
  beanbag(c = 0xff9ec0) { const g = new THREE.Group(); const [a, b] = SwapGroups(g); AddSphere(a, 0.45, c, 0, 0.26, 0, 1, 0.6, 1); AddSphere(b, 0.45, c, 0, 0.16, 0, 1.15, 0.36, 1.1); AddBox(b, 0.3, 0.02, 0.04, PALETTE.ink, 0.2, 0.33, 0.1).rotation.y = 0.5; return g; },
  pen() { const g = new THREE.Group(); AddCyl(g, 0.018, 0.018, 0.3, 0x2a4cc9, 0, 0.02, 0).rotation.x = Math.PI / 2; AddCone(g, 0.018, 0.05, 0x9aa3ad, 0, 0.02, 0.175).rotation.x = Math.PI / 2; AddBox(g, 0.01, 0.03, 0.1, 0x9aa3ad, 0.02, 0.035, -0.08); return g; },
  bust() { const g = new THREE.Group(); const w = 0xf4f0ea; AddBox(g, 0.26, 0.1, 0.22, w, 0, 0.05, 0); AddSphere(g, 0.2, w, 0, 0.2, 0, 1.2, 0.6, 0.8); AddCyl(g, 0.06, 0.07, 0.12, w, 0, 0.32, 0); AddSphere(g, 0.12, w, 0, 0.47, 0, 0.9, 1.1, 1); AddSphere(g, 0.04, w, 0, 0.46, 0.11); for (let i = 0; i < 5; i++) AddSphere(g, 0.045, w, Math.cos(i * 0.7 - 1.4) * 0.1, 0.56, Math.sin(i * 0.7 - 1.4) * 0.08 - 0.02); return g; },
  dino() { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'z'; g.userData.tiltAngle = 1.4; t.scale.setScalar(1.5); const bone = 0xf4ecd8;
    AddBox(t, 1.0, 0.08, 0.4, PALETTE.woodDark, 0, 0.04, 0); for (const z of [-0.1, 0.1]) { AddCyl(t, 0.03, 0.03, 0.6, bone, -0.1, 0.38, z); AddCyl(t, 0.03, 0.03, 0.6, bone, 0.25, 0.38, z); }
    for (let i = 0; i < 8; i++) { AddSphere(t, 0.05, bone, -0.45 + i * 0.13, 0.72 + Math.sin(i * 0.5) * 0.08, 0); AddTorus(t, 0.1, 0.012, bone, -0.3 + i * 0.07, 0.68, 0).rotation.y = Math.PI / 2; }
    AddBox(t, 0.3, 0.14, 0.14, bone, 0.62, 0.92, 0); AddBox(t, 0.16, 0.04, 0.12, bone, 0.68, 0.84, 0); AddSphere(t, 0.02, PALETTE.ink, 0.62, 0.96, 0.06); for (let i = 0; i < 4; i++) AddSphere(t, 0.03, bone, -0.62 - i * 0.1, 0.62 - i * 0.07, 0); return g; },
  ropes() { const g = new THREE.Group(); const t = NewGroup(g); g.userData.tilt = t; g.userData.tiltAxis = 'x'; g.userData.tiltAngle = 1.3;
    for (const x of [-0.7, 0.7]) { AddCyl(t, 0.12, 0.14, 0.04, PALETTE.gold, x, 0.02, 0); AddCyl(t, 0.025, 0.025, 0.85, PALETTE.gold, x, 0.44, 0); AddSphere(t, 0.05, PALETTE.gold, x, 0.88, 0); }
    for (let i = 0; i < 8; i++) { const x = -0.62 + i * 0.177, y = 0.8 - Math.sin((i + 0.5) / 8 * Math.PI) * 0.2; AddCyl(t, 0.025, 0.025, 0.19, 0xc0203a, x, y, 0).rotation.z = Math.PI / 2 + Math.cos((i + 0.5) / 8 * Math.PI) * 0.5; } return g; },
  fabegg() { const g = new THREE.Group(); AddCyl(g, 0.08, 0.1, 0.06, PALETTE.gold, 0, 0.03, 0); AddCyl(g, 0.02, 0.03, 0.08, PALETTE.gold, 0, 0.1, 0); AddSphere(g, 0.11, 0xc0306a, 0, 0.25, 0, 1, 1.3, 1); AddTorus(g, 0.11, 0.012, PALETTE.gold, 0, 0.25, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) AddOcta(g, 0.02, 0xbfe8ff, Math.cos(i) * 0.105, 0.25 + Math.sin(i * 2) * 0.06, Math.sin(i) * 0.105); AddOcta(g, 0.035, 0xbfe8ff, 0, 0.4, 0); return g; },
  crown() { const g = new THREE.Group(); AddCyl(g, 0.13, 0.12, 0.08, PALETTE.gold, 0, 0.04, 0, 10); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; AddCone(g, 0.035, 0.1, PALETTE.gold, Math.cos(a) * 0.12, 0.13, Math.sin(a) * 0.12, 4); AddSphere(g, 0.02, [PALETTE.red, 0x5fd38d, 0x4a6fd1][i % 3], Math.cos(a) * 0.125, 0.05, Math.sin(a) * 0.125); } return g; },
  mic() { const g = new THREE.Group(); AddCyl(g, 0.08, 0.09, 0.03, PALETTE.ink, 0, 0.015, 0); AddCyl(g, 0.012, 0.012, 0.26, 0x9aa3ad, 0, 0.15, 0).rotation.x = 0.25; AddSphere(g, 0.05, 0x3a3a4a, 0, 0.29, 0.07, 1, 1.3, 1); AddBox(g, 0.08, 0.06, 0.02, PALETTE.red, 0, 0.21, 0.06); return g; },
  tvcamera(s = 1.35) { const root = new THREE.Group(); const g = NewGroup(root); g.scale.setScalar(s); // 人の背丈に合わせて大きめ
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, l = AddCyl(g, 0.02, 0.02, 1.05, PALETTE.ink, Math.cos(a) * 0.18, 0.5, Math.sin(a) * 0.18); l.rotation.z = Math.cos(a) * -0.32; l.rotation.x = Math.sin(a) * 0.32; }
    AddBox(g, 0.36, 0.34, 0.62, 0x3a3a4a, 0, 1.15, 0); AddCyl(g, 0.12, 0.1, 0.26, PALETTE.ink, 0, 1.15, -0.42).rotation.x = Math.PI / 2; AddBox(g, 0.3, 0.06, 0.06, 0x9aa3ad, 0, 1.36, 0.25); AddSphere(g, 0.03, PALETTE.red, 0.12, 1.36, -0.2);
    const [a, b] = SwapGroups(g); AddScreen(a, TEX.CamNews, 0.32, 0.22, 0, 1.15, 0.315); AddScreen(b, TEX.CamCat, 0.32, 0.22, 0, 1.15, 0.315); root.userData.a = a; root.userData.b = b; return root; },
  painting(t = 'Starry', w = 1.1, h = 0.85, y = 1.85, dz = -1.1, frame = PALETTE.gold) { const g = new THREE.Group(); const p = NewGroup(g, 0, y, dz); AddBox(p, w + 0.18, h + 0.18, 0.08, frame, 0, 0, 0); AddScreen(p, TEX[t], w, h, 0, 0, 0.05);
    const [, b] = SwapGroups(g); AddMarks(b, -0.15, y - 0.1, dz + 0.07, 'z', 0xf4f0e8); AddMarks(b, 0.2, y + 0.15, dz + 0.07, 'z', 0xf4f0e8); return g; },
  cuecards() { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = AddCyl(g, 0.015, 0.015, 1.0, PALETTE.woodDark, s * 0.25, 0.5, 0); l.rotation.z = s * 0.12; } AddBox(g, 0.7, 0.04, 0.06, PALETTE.woodDark, 0, 0.7, 0.02);
    const [a, b] = SwapGroups(g); AddScreen(a, TEX.Cue, 0.62, 0.44, 0, 0.94, 0.05); AddScreen(b, TEX.CueDoodle, 0.62, 0.44, 0, 0.94, 0.05); return g; },
  applause() { const g = new THREE.Group(); AddBox(g, 0.4, 0.5, 0.34, 0x2a4cc9, 0, 0.25, 0); AddBox(g, 0.44, 0.04, 0.38, PALETTE.yellow, 0, 0.52, 0); AddCyl(g, 0.1, 0.11, 0.06, PALETTE.red, 0, 0.57, 0); AddBox(g, 0.3, 0.08, 0.01, PALETTE.white, 0, 0.32, 0.175); return g; },
  script() { const g = new THREE.Group(); AddBox(g, 0.24, 0.04, 0.32, PALETTE.white, 0, 0.02, 0); AddBox(g, 0.245, 0.045, 0.06, PALETTE.red, 0, 0.022, -0.13); AddBox(g, 0.14, 0.003, 0.04, 0x3b1f2b, 0, 0.043, 0.04); return g; },
  lightstand(c = 0xfff1c0) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, l = AddCyl(g, 0.015, 0.015, 0.5, PALETTE.ink, Math.cos(a) * 0.15, 0.22, Math.sin(a) * 0.15); l.rotation.z = Math.cos(a) * -0.55; l.rotation.x = Math.sin(a) * 0.55; }
    AddCyl(g, 0.02, 0.02, 1.6, PALETTE.ink, 0, 1.1, 0); AddBox(g, 0.5, 0.4, 0.2, PALETTE.ink, 0, 1.95, 0); Place(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), MatGlow(c)), g, 0, 1.95, 0.11); return g; },
  sculpture(c = 0xff4f8b) { const g = new THREE.Group(); AddTorus(g, 0.18, 0.06, c, 0, 0.3, 0).rotation.y = 0.6; AddSphere(g, 0.1, PALETTE.yellow, 0.1, 0.55, 0); AddCone(g, 0.08, 0.3, 0x4a6fd1, -0.1, 0.12, 0.05, 4); return g; },
};
