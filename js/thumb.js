'use strict';
// =====================================================================
// thumb.js : いたずら図鑑の詳細に出す「いたずらの一枚絵」
//   3Dで「どこで・何を・どうしたか」が分かる場面を作り、擬音の吹き出しを重ねて画像にする
// =====================================================================
const THUMB_PARAMS = {
  W: 560, H: 420, FOV: 30, MARGIN: 1.18,
  ITEM_MIN: 0.62,         // 小さい物はこの大きさまで拡大して見やすくする
  ITEM_MAX_SCALE: 2.2,
  SHARDS: 10,
};
// 壁に掛かっている物（後ろに壁を描く）
const THUMB_WALL_ITEMS = ['curtain', 'shoji', 'kakejiku', 'whiteboard', 'portrait', 'noren', 'wallboard', 'painting'];

// 家具の色（ビルダーの既定色に合わせる）
function ThumbFurnitureColors(f) {
  switch (f.kind) {
    case 'table': return { top: f.color || PALETTE.woodLight, body: f.leg || PALETTE.wood, legs: true };
    case 'counter': return { top: f.top || PALETTE.wood, body: f.color || PALETTE.cream };
    case 'block': return { top: f.top || f.color || PALETTE.wood, body: f.color || PALETTE.wood };
    case 'roundtable': return { top: f.color || PALETTE.white, body: f.leg || PALETTE.ink, legs: true };
    case 'clothtable': return { top: f.cloth || PALETTE.white, body: f.cloth || PALETTE.white };
    case 'kotatsu': return { top: PALETTE.woodLight, body: f.color || 0xe2553e };
    case 'piano': return { top: PALETTE.black, body: PALETTE.black };
    case 'pedestal': return { top: f.color || 0xece6dc, body: f.color || 0xece6dc };
    case 'tower': return { top: f.color || 0xff9ec0, body: 0xe8d3a8, legs: true };
    case 'sofa': return { top: f.color || 0x7a5cd6, body: f.color || 0x7a5cd6 };
    case 'stool': return { top: f.color || PALETTE.woodLight, body: f.color || PALETTE.woodLight };
    case 'bed': return { top: f.blanket || 0x8fd3ff, body: f.color || PALETTE.woodLight };
    case 'tvboard': return { top: f.color || PALETTE.woodDark, body: f.color || PALETTE.woodDark };
    case 'lowshelf': return { top: f.top || PALETTE.woodDark, body: f.color || PALETTE.wood };
    case 'crt': return { top: 0xd8cdb4, body: 0xd8cdb4 };
    case 'schooldesk': return { top: 0xe8c48a, body: 0x8a949e, legs: true };
    case 'gondola': return { top: 0x9aa3ad, body: 0xe8ecef };
    case 'bench': return { top: f.color || PALETTE.woodLight, body: f.leg || PALETTE.ink, legs: true };
    case 'kitchenette': return { top: f.top || PALETTE.wood, body: f.color || PALETTE.cream };
    default: return { top: PALETTE.woodLight, body: PALETTE.wood };
  }
}

const Thumb = {
  _renderer: null, _cache: {},
  _Init() {
    if (this._renderer) return;
    this._renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this._renderer.setPixelRatio(1); this._renderer.setSize(THUMB_PARAMS.W, THUMB_PARAMS.H, false);
    this._renderer.setClearColor(0x000000, 0);
    this._renderer.shadowMap.enabled = true;
  },
  // 着せ替えが変わったら描き直すため、装備もキーに含める
  Get(entry) {
    const ck = entry.key + '|' + JSON.stringify(Save.Data.Equip);
    if (this._cache[ck]) return this._cache[ck];
    this._Init();
    return (this._cache[ck] = this._Compose(entry, this._Render(entry)));
  },
  // ---------------- 3Dの場面 ----------------
  _Render(entry) {
    const def = entry.def, st = entry.stage, scene = new THREE.Scene(), makeName = def.make[0];
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6a50, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 0.65); sun.position.set(2.5, 6, 4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(4.5, 48), Mat(st.wall)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const item = MAKERS[makeName](...def.make.slice(1));
    item.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const furn = def.on ? st.furniture.find(f => f.id === def.on) : null;
    const baseY = furn ? furn.h : (def.y || 0);
    const cat = new CatModel(scene); cat.ApplyLook(Save.Data.Equip);
    cat.Root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const pose = {}, focus = new THREE.Group(); scene.add(focus); focus.add(item);

    // 長押し・連打は「やらかした後」の見た目
    if (def.type === 'hold' || def.type === 'mash') {
      const ud = item.userData, fx = def.fx || {};
      if (ud.a && fx.swap) ud.a.visible = false; if (ud.b) ud.b.visible = true;
      if (fx.tilt) (ud.tilt || item).rotation[ud.tiltAxis || 'z'] = ud.tiltAngle ?? fx.tilt;
      if (fx.scatter) for (let i = 0; i < Math.min(fx.scatter.n, 12); i++) { const a = i / 12 * Math.PI * 2, r = 0.35 + (i % 3) * 0.18; const p = AddSphere(scene, 0.1, fx.scatter.c, Math.cos(a) * r + 0.2, 0.03, Math.sin(a) * r + 0.3, 1, 0.3, 0.9); p.castShadow = false; }
    }
    // 小さい物は拡大（押し落とし・運ぶ・連打の小物）
    if (['push', 'carry', 'mash'].includes(def.type) || (def.type === 'hold' && def.on && !['pc', 'fish', 'chicken', 'register'].includes(makeName))) {
      const s0 = new THREE.Box3().setFromObject(item).getSize(new THREE.Vector3());
      const m = Math.max(s0.x, s0.y, s0.z);
      if (m > 0.01 && m < THUMB_PARAMS.ITEM_MIN) item.scale.setScalar(Math.min(THUMB_PARAMS.ITEM_MAX_SCALE, THUMB_PARAMS.ITEM_MIN / m));
    }

    switch (def.type) {
      case 'push': {
        // 家具の上の猫が、端の物を押し落とす瞬間＋床に破片
        this._Furniture(scene, furn, baseY);
        item.position.set(0.62, baseY + 0.12, 0); item.rotation.z = -0.55;
        cat.Root.position.set(-0.45, baseY, 0.05); cat.Root.rotation.y = Math.PI / 2; pose.swipe = true;
        for (let i = 0; i < THUMB_PARAMS.SHARDS; i++) { const b = AddBox(scene, Rand(0.05, 0.12), 0.03, Rand(0.05, 0.12), i % 3 ? (def.color || PALETTE.white) : PALETTE.white, 1.15 + Rand(-0.35, 0.35), 0.02, Rand(-0.4, 0.45)); b.rotation.y = Rand(0, 3); }
        for (let i = 0; i < 3; i++) { const l = AddBox(scene, 0.02, 0.28, 0.02, PALETTE.white, 0.95 + i * 0.12, baseY - 0.05 - i * 0.05, 0.25); l.castShadow = false; } // 落ちる線
        break;
      }
      case 'carry': {
        // 獲物をくわえて隠し箱へ向かうところ
        const r = 0.55; cat.Root.rotation.y = r; pose.moving = true;
        item.position.set(Math.sin(r) * 0.82, 0.62, Math.cos(r) * 0.82); item.rotation.y = r;
        const hb = st.items.find(i => i.type === 'hide');
        const box = MAKERS[hb.make[0]](...hb.make.slice(1)); box.position.set(1.7, 0, 1.2); box.rotation.y = -0.5; scene.add(box);
        break;
      }
      case 'paint': {
        // トレイを踏んで、足あとを付けながら歩いていく
        cat.Root.position.set(1.5, 0, 0.55); cat.Root.rotation.y = 1.7; pose.moving = true;
        for (let i = 0; i < 6; i++) { const g = NewGroup(scene, 0.35 + i * 0.22, 0.012, 0.12 + (i % 2) * 0.16 + i * 0.05); g.rotation.y = 1.7; const pad = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), Mat(def.paint)); pad.rotation.x = -Math.PI / 2; g.add(pad); for (let k = 0; k < 3; k++) { const toe = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), Mat(def.paint)); toe.rotation.x = -Math.PI / 2; toe.position.set((k - 1) * 0.05, 0, 0.09); g.add(toe); } }
        break;
      }
      default: { // hold / mash
        item.position.y = baseY; // 家具の上・タワーの上・床の間の上など
        if (!furn && baseY > 0.2 && !THUMB_WALL_ITEMS.includes(makeName)) AddBox(scene, 2.0, baseY, 1.0, 0xff9ec0, -0.4, baseY / 2, 0); // 高い所（キャットタワー）の足場
        if (makeName === 'marks') {
          // ソファの正面で爪とぎ
          const sofa = st.furniture.find(f => f.kind === 'sofa'), c = sofa ? sofa.color || 0x7a5cd6 : 0x7a5cd6;
          AddBox(scene, 1.1, 0.5, 1.6, c, -0.97, 0.25, 0); AddBox(scene, 0.35, 1.0, 1.6, c, -1.6, 0.5, 0);
          cat.Root.position.set(0.25, 0, 0.15); cat.Root.rotation.y = -Math.PI / 2;
        } else if (THUMB_WALL_ITEMS.includes(makeName)) {
          // 壁に掛かった物に飛びつく
          const b = new THREE.Box3().setFromObject(item), cx = (b.min.x + b.max.x) / 2;
          AddBox(scene, 4.2, 3.6, 0.1, st.wall, cx, 1.8, b.min.z - 0.06).receiveShadow = true;
          if (makeName === 'kakejiku') AddBox(scene, 2.2, 0.3, 1.0, 0x6b3e22, cx, 0.15, b.min.z + 0.6);
          if (makeName === 'curtain' || makeName === 'noren') {
            // カーテン・のれんにしがみついてぶら下がる
            cat.Root.position.set(cx + 0.1, makeName === 'curtain' ? 1.0 : 1.2, b.max.z + 0.25); cat.Root.rotation.set(-0.5, Math.PI - 0.25, 0);
          } else {
            // 壁の物が隠れないよう、猫は横から飛びつく
            cat.Root.position.set(b.min.x - 0.25, baseY, b.max.z + 0.5); cat.Root.rotation.y = Math.atan2(cx - (b.min.x - 0.25), (b.min.z + 0.1) - (b.max.z + 0.5));
          }
          pose.holding = true;
        } else if (makeName === 'fusuma') {
          const b = new THREE.Box3().setFromObject(item);
          AddBox(scene, 0.1, 3.4, 3.2, st.wallSide, b.max.x + 0.06, 1.7, 0);
          cat.Root.position.set(b.max.x - 0.95, 0, 0.3); cat.Root.rotation.y = Math.PI / 2;
        } else {
          if (furn) this._Furniture(scene, furn, baseY);
          if (makeName === 'hairball') { const rug = st.furniture.find(f => f.kind === 'rug'); const r = new THREE.Mesh(new THREE.CircleGeometry(1.3, 36), Mat(rug ? rug.color : 0xff7fa8)); r.rotation.x = -Math.PI / 2; r.position.y = 0.006; r.receiveShadow = true; scene.add(r); }
          cat.Root.position.set(-0.75, baseY, 0.1); cat.Root.rotation.y = Math.PI / 2;
          if (makeName === 'pc') { cat.Root.position.set(-0.05, baseY, 0.1); cat.Root.rotation.y = 0.4; } // キーボードの上に座っている
          if (makeName === 'tp') { cat.Root.position.set(-0.2, 0, 0.35); cat.Root.rotation.y = Math.PI / 2 + 0.3; }
          if (makeName === 'none') { // ピアノ連打：鍵盤の前
            AddBox(scene, 2.2, 0.65, 1.4, PALETTE.black, 0.2, 0.68, -0.9); AddBox(scene, 1.9, 0.06, 0.25, PALETTE.white, 0.2, 0.7, -0.08);
            cat.Root.position.set(0, 0.68, 0.0); cat.Root.rotation.y = Math.PI;
          }
        }
        pose.holding = def.type === 'hold' && makeName !== 'pc'; pose.swipe = def.type === 'mash';
        if (def.type === 'mash') for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const s = Place(new THREE.Mesh(new THREE.OctahedronGeometry(0.07), MatGlow(i % 2 ? 0xffd23f : 0xffffff)), scene, item.position.x + Math.cos(a) * 0.45, baseY + 0.45 + Math.sin(a) * 0.3, 0.3); s.scale.set(1, 1, 0.4); }
      }
    }
    cat.Animate(0.016, pose);

    // 猫といたずら対象が両方大きく入るように枠を決める（家具・壁・床に広がった跡は見切れてOK）
    const frame = new THREE.Box3();
    const spread = item.userData.b && ['tp'].includes(makeName);
    for (const ch of item.children) if (!(spread && ch === item.userData.b)) frame.expandByObject(ch);
    if (frame.isEmpty()) frame.setFromObject(item);
    frame.union(new THREE.Box3().setFromObject(cat.Root));
    const center = frame.getCenter(new THREE.Vector3()), size = frame.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(THUMB_PARAMS.FOV, THUMB_PARAMS.W / THUMB_PARAMS.H, 0.05, 100);
    const maxDim = Math.max(size.x * 0.72, size.y, size.z * 0.72, 0.9);
    const dist = maxDim / (2 * Math.tan(THREE.MathUtils.degToRad(THUMB_PARAMS.FOV) / 2)) * THUMB_PARAMS.MARGIN + 0.8;
    const dir = new THREE.Vector3(0.28, 0.5, 1).normalize();
    center.y += size.y * 0.06;
    cam.position.copy(center).addScaledVector(dir, dist); cam.lookAt(center);
    this._renderer.render(scene, cam);
    const img = document.createElement('canvas'); img.width = THUMB_PARAMS.W; img.height = THUMB_PARAMS.H;
    img.getContext('2d').drawImage(this._renderer.domElement, 0, 0);
    scene.traverse(o => { if (o.geometry && !Object.values(FX_GEO).includes(o.geometry)) o.geometry.dispose(); });
    return img;
  },
  // 家具の一部（いたずらの舞台）
  _Furniture(scene, f, h) {
    if (!f || h <= 0) return;
    const c = ThumbFurnitureColors(f), x0 = -1.6, x1 = 0.85, w = x1 - x0, cx = (x0 + x1) / 2;
    AddBox(scene, w, 0.08, 1.3, c.top, cx, h - 0.04, 0).receiveShadow = true;
    if (c.legs) { for (const [lx, lz] of [[x1 - 0.12, 0.5], [x1 - 0.12, -0.5]]) AddBox(scene, 0.09, h - 0.08, 0.09, c.body, lx, (h - 0.08) / 2, lz); }
    else AddBox(scene, w, h - 0.08, 1.3, c.body, cx, (h - 0.08) / 2, 0);
  },
  // ---------------- 擬音の吹き出しを重ねる ----------------
  _Compose(entry, img) {
    const W = THUMB_PARAMS.W, H = THUMB_PARAMS.H, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
    const text = entry.def.shout || ''; if (!text) return cv.toDataURL('image/png');
    const font = '"Mochiy Pop One","M PLUS Rounded 1c",system-ui,sans-serif';
    let size = 38; g.font = size + 'px ' + font;
    while (g.measureText(text).width > W * 0.5 && size > 18) { size -= 2; g.font = size + 'px ' + font; }
    const tw = g.measureText(text).width, cx = W - tw / 2 - 36, cy = 50;
    // ギザギザの爆発型吹き出し
    const rx = tw / 2 + 34, ry = size * 0.95 + 14, n = 18;
    g.save(); g.translate(cx, cy); g.rotate(-0.06);
    g.beginPath();
    for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, k = i % 2 ? 0.82 : 1.06; const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#3b1f2b'; g.stroke();
    g.font = size + 'px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.lineJoin = 'round'; g.strokeText(text, 0, 2);
    g.fillStyle = '#e0245e'; g.fillText(text, 0, 2);
    g.restore();
    return cv.toDataURL('image/png');
  },
};
