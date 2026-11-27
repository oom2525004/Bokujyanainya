'use strict';
// =====================================================================
// cat.js : ショップ品ぞろえ・猫モデル（着せ替え）・操作・オーラ
// =====================================================================

// ===================== ショップの品ぞろえ =====================
const SHOP_SLOTS = [
  { id: 'fur', name: '毛色' }, { id: 'pattern', name: '柄' }, { id: 'eyes', name: '目' }, { id: 'body', name: '体型' },
  { id: 'hat', name: '頭' }, { id: 'glasses', name: 'メガネ' }, { id: 'neck', name: '首まわり' }, { id: 'back', name: '背中' },
  { id: 'tail', name: 'しっぽ' }, { id: 'aura', name: 'オーラ' },
];
// price 0 は最初から持っている
const SHOP_ITEMS = [
  // 毛色: fur=毛, belly=おなか, mark=柄の色
  { id: 'fur_tora', slot: 'fur', name: '茶トラ', price: 0, fur: 0xffa94d, belly: 0xfff1de, mark: 0xe8772e, desc: 'いたずら界の王道カラー' },
  { id: 'fur_white', slot: 'fur', name: 'まっしろ', price: 120, fur: 0xfbf8f2, belly: 0xffffff, mark: 0xd8d0c4, desc: '汚れが目立つ。いたずら向きではない' },
  { id: 'fur_black', slot: 'fur', name: 'くろねこ', price: 150, fur: 0x2e2a30, belly: 0x4a4450, mark: 0x18161a, desc: '夜の隠密行動に' },
  { id: 'fur_gray', slot: 'fur', name: 'グレー', price: 120, fur: 0x9aa0a8, belly: 0xe6e8ec, mark: 0x6c727a, desc: 'ロシアンブルー風' },
  { id: 'fur_saba', slot: 'fur', name: 'サバトラ', price: 150, fur: 0x8f8a7a, belly: 0xece6d8, mark: 0x4a463c, desc: '渋い。通好み' },
  { id: 'fur_cream', slot: 'fur', name: 'クリーム', price: 120, fur: 0xffe0a8, belly: 0xfff8e8, mark: 0xf0c078, desc: 'ふんわりおいしそう' },
  { id: 'fur_choco', slot: 'fur', name: 'チョコ', price: 180, fur: 0x7a4a2e, belly: 0xd8b090, mark: 0x4a2a18, desc: 'バレンタイン限定っぽい' },
  { id: 'fur_pink', slot: 'fur', name: 'ももいろ', price: 300, fur: 0xff9ec0, belly: 0xffe4ee, mark: 0xff6f9f, desc: 'ありえない色。でもかわいい' },
  { id: 'fur_sky', slot: 'fur', name: 'そらいろ', price: 300, fur: 0x8fd3ff, belly: 0xe8f7ff, mark: 0x4aa8e0, desc: '空から来たのかもしれない' },
  { id: 'fur_mint', slot: 'fur', name: 'ミント', price: 300, fur: 0x8fe0c0, belly: 0xeafff6, mark: 0x4ab890, desc: 'スースーする' },
  { id: 'fur_alien', slot: 'fur', name: '宇宙ねこ', price: 600, fur: 0x5fd35f, belly: 0xc8ffc8, mark: 0x2a8a2a, desc: 'ワレワレハ ネコ デアル' },
  { id: 'fur_gold', slot: 'fur', name: 'ゴールド', price: 1200, fur: 0xf2c94c, belly: 0xfff2b0, mark: 0xc8961e, glow: 0x3a2a00, desc: '成金。全身が金' },
  { id: 'fur_rainbow', slot: 'fur', name: 'レインボー', price: 2000, fur: 0xff4f8b, belly: 0xffffff, mark: 0xffffff, rainbow: true, desc: '色がずっと変わる伝説の毛並み' },
  // 柄
  { id: 'pat_stripe', slot: 'pattern', name: 'しましま', price: 0, desc: 'トラ柄のしましま' },
  { id: 'pat_none', slot: 'pattern', name: '無地', price: 0, desc: 'シンプルイズベスト' },
  { id: 'pat_spots', slot: 'pattern', name: 'ぶち', price: 100, desc: 'まだら模様' },
  { id: 'pat_hachi', slot: 'pattern', name: 'ハチワレ', price: 200, desc: '頭がハの字に割れた柄。白い靴下つき' },
  { id: 'pat_socks', slot: 'pattern', name: 'くつした', price: 100, desc: '足先だけ白い' },
  { id: 'pat_calico', slot: 'pattern', name: '三毛', price: 250, desc: 'オレンジと黒のパッチ' },
  { id: 'pat_cow', slot: 'pattern', name: 'うし柄', price: 250, desc: 'モー' },
  { id: 'pat_heart', slot: 'pattern', name: 'ハート柄', price: 400, desc: '体にハートが浮かんでいる' },
  { id: 'pat_star', slot: 'pattern', name: '星柄', price: 400, desc: '背中に星がきらめく' },
  // 目
  { id: 'eye_normal', slot: 'eyes', name: 'ふつう', price: 0, desc: 'キョロキョロ動く大きな目' },
  { id: 'eye_kira', slot: 'eyes', name: 'キラキラ', price: 150, desc: '少女漫画の目' },
  { id: 'eye_thin', slot: 'eyes', name: '糸目', price: 120, desc: '何を考えているか分からない' },
  { id: 'eye_heart', slot: 'eyes', name: 'ハート目', price: 250, desc: '恋するいたずら猫' },
  { id: 'eye_guru', slot: 'eyes', name: 'ぐるぐる', price: 250, desc: '目が回っている' },
  { id: 'eye_jito', slot: 'eyes', name: 'ジト目', price: 180, desc: '飼い主を見下す目' },
  { id: 'eye_glow', slot: 'eyes', name: '光る目', price: 500, desc: '夜に光る。こわい' },
  // 体型
  { id: 'body_normal', slot: 'body', name: 'ふつう', price: 0, desc: '標準体型' },
  { id: 'body_chubby', slot: 'body', name: 'ぽっちゃり', price: 200, torso: [1.35, 1.2, 1.1], desc: 'つまみ食いの成果' },
  { id: 'body_slim', slot: 'body', name: 'スリム', price: 200, torso: [0.78, 0.88, 1.05], desc: 'シュッとしている' },
  { id: 'body_chibi', slot: 'body', name: 'ちびねこ', price: 300, root: 0.72, head: 1.3, desc: '頭が大きい子猫体型' },
  { id: 'body_big', slot: 'body', name: 'でかねこ', price: 500, root: 1.4, desc: '存在感がすごい' },
  { id: 'body_long', slot: 'body', name: 'ながーい', price: 800, length: 1.8, desc: '猫は液体であり、伸びる' },
  // 頭
  { id: 'hat_none', slot: 'hat', name: 'なし', price: 0, desc: '何もかぶらない' },
  { id: 'hat_crown', slot: 'hat', name: '王冠', price: 800, desc: 'いたずらの王' },
  { id: 'hat_silk', slot: 'hat', name: 'シルクハット', price: 400, desc: '紳士的にいたずら' },
  { id: 'hat_straw', slot: 'hat', name: '麦わら帽子', price: 250, desc: '夏休み気分' },
  { id: 'hat_santa', slot: 'hat', name: 'サンタ帽', price: 300, desc: 'プレゼント（破壊）を届けに' },
  { id: 'hat_hachimaki', slot: 'hat', name: 'ねじりはちまき', price: 150, desc: 'やる気まんまん' },
  { id: 'hat_party', slot: 'hat', name: 'パーティー帽', price: 150, desc: '毎日がパーティー' },
  { id: 'hat_halo', slot: 'hat', name: '天使の輪', price: 600, desc: 'いたずらしても許されそう' },
  { id: 'hat_devil', slot: 'hat', name: '悪魔のツノ', price: 600, desc: '本性があらわに' },
  { id: 'hat_flower', slot: 'hat', name: '花かんむり', price: 250, desc: '春のおでかけ' },
  { id: 'hat_space', slot: 'hat', name: '宇宙ヘルメット', price: 900, desc: '宇宙からのいたずら' },
  { id: 'hat_chonmage', slot: 'hat', name: 'ちょんまげ', price: 350, desc: '殿、ご乱心' },
  { id: 'hat_chef', slot: 'hat', name: 'コック帽', price: 300, desc: 'つまみ食いのプロ' },
  { id: 'hat_beret', slot: 'hat', name: 'ベレー帽', price: 200, desc: '芸術的ないたずら' },
  { id: 'hat_banana', slot: 'hat', name: '頭にバナナ', price: 120, desc: 'なぜかバナナが乗っている' },
  { id: 'hat_pudding', slot: 'hat', name: '頭にプリン', price: 180, desc: '落としたら負け' },
  { id: 'hat_cardboard', slot: 'hat', name: '段ボールかぶり', price: 220, desc: '隠れているつもり' },
  { id: 'hat_frog', slot: 'hat', name: 'カエル帽', price: 280, desc: 'ケロケロ' },
  // メガネ
  { id: 'gl_none', slot: 'glasses', name: 'なし', price: 0, desc: '裸眼' },
  { id: 'gl_round', slot: 'glasses', name: '丸メガネ', price: 150, desc: 'インテリ風' },
  { id: 'gl_sun', slot: 'glasses', name: 'サングラス', price: 250, desc: 'ワルの証' },
  { id: 'gl_heart', slot: 'glasses', name: 'ハートグラス', price: 300, desc: 'パリピ' },
  { id: 'gl_nose', slot: 'glasses', name: '鼻メガネ', price: 350, desc: '変装は完璧' },
  { id: 'gl_mono', slot: 'glasses', name: '片眼鏡', price: 400, desc: '貴族のたしなみ' },
  { id: 'gl_goggle', slot: 'glasses', name: 'ゴーグル', price: 300, desc: '安全第一でいたずら' },
  { id: 'gl_3d', slot: 'glasses', name: '3Dメガネ', price: 200, desc: '飛び出していたずら' },
  { id: 'gl_star', slot: 'glasses', name: 'スターグラス', price: 450, desc: 'スターの風格' },
  // 首まわり
  { id: 'neck_none', slot: 'neck', name: 'なし', price: 0, desc: '何もつけない' },
  { id: 'neck_bell', slot: 'neck', name: '鈴の首輪', price: 100, desc: 'チリンチリン（隠密には不向き）' },
  { id: 'neck_bow', slot: 'neck', name: '蝶ネクタイ', price: 200, desc: 'フォーマルにいたずら' },
  { id: 'neck_scarf', slot: 'neck', name: 'スカーフ', price: 180, desc: 'おしゃれさん' },
  { id: 'neck_cape', slot: 'neck', name: 'ヒーローマント', price: 500, desc: '正義のいたずら' },
  { id: 'neck_bib', slot: 'neck', name: 'よだれかけ', price: 120, desc: 'つまみ食いに備えて' },
  { id: 'neck_gold', slot: 'neck', name: '金のネックレス', price: 700, desc: 'ジャラジャラ' },
  { id: 'neck_ring', slot: 'neck', name: '浮き輪', price: 300, desc: 'どこで泳ぐつもりなのか' },
  { id: 'neck_collar', slot: 'neck', name: 'エリザベスカラー', price: 250, desc: '動物病院帰り' },
  { id: 'neck_lei', slot: 'neck', name: 'ハワイアンレイ', price: 280, desc: 'アロハ' },
  // 背中
  { id: 'back_none', slot: 'back', name: 'なし', price: 0, desc: '何も背負わない' },
  { id: 'back_angel', slot: 'back', name: '天使の羽', price: 700, desc: 'パタパタ' },
  { id: 'back_bat', slot: 'back', name: 'コウモリの羽', price: 700, desc: '小悪魔の羽' },
  { id: 'back_randoseru', slot: 'back', name: 'ランドセル', price: 300, desc: 'ピカピカの1年生' },
  { id: 'back_jet', slot: 'back', name: 'ジェットパック', price: 1000, desc: '火が出る（飛べない）' },
  { id: 'back_shell', slot: 'back', name: 'カメの甲羅', price: 350, desc: '防御力アップ（気分）' },
  { id: 'back_turtle', slot: 'back', name: 'ちびガメ', price: 400, desc: '背中に友だちが乗っている' },
  { id: 'back_flag', slot: 'back', name: '旗', price: 250, desc: '「いたずら中」の旗' },
  // しっぽ
  { id: 'tail_none', slot: 'tail', name: 'なし', price: 0, desc: '何もつけない' },
  { id: 'tail_ribbon', slot: 'tail', name: 'リボン', price: 150, desc: 'しっぽにリボン' },
  { id: 'tail_bell', slot: 'tail', name: '鈴', price: 120, desc: 'しっぽでチリン' },
  { id: 'tail_fire', slot: 'tail', name: '燃えるしっぽ', price: 600, desc: 'アチチ' },
  { id: 'tail_star', slot: 'tail', name: '星', price: 350, desc: 'しっぽの先がスター' },
  { id: 'tail_balloon', slot: 'tail', name: '風船', price: 400, desc: 'ふわふわ浮かぶ' },
  { id: 'tail_fish', slot: 'tail', name: '魚の骨', price: 200, desc: 'つまみ食いの戦利品' },
  // オーラ（移動中に出る）
  { id: 'aura_none', slot: 'aura', name: 'なし', price: 0, desc: 'オーラなし' },
  { id: 'aura_kira', slot: 'aura', name: 'キラキラ', price: 400, desc: '歩くとキラキラ' },
  { id: 'aura_heart', slot: 'aura', name: 'ハート', price: 400, desc: '歩くとハート' },
  { id: 'aura_fire', slot: 'aura', name: '炎', price: 700, desc: '燃えるいたずら魂' },
  { id: 'aura_leaf', slot: 'aura', name: '葉っぱ', price: 300, desc: '風のように' },
  { id: 'aura_bubble', slot: 'aura', name: 'しゃぼん玉', price: 350, desc: 'ぷかぷか' },
  { id: 'aura_money', slot: 'aura', name: 'お札', price: 1500, desc: '成金オーラ' },
  { id: 'aura_note', slot: 'aura', name: '音符', price: 500, desc: 'ごきげんな足取り' },
];
const DEFAULT_EQUIP = { fur: 'fur_tora', pattern: 'pat_stripe', eyes: 'eye_normal', body: 'body_normal', hat: 'hat_none', glasses: 'gl_none', neck: 'neck_none', back: 'back_none', tail: 'tail_none', aura: 'aura_none' };
const ITEM_BY_ID = Object.fromEntries(SHOP_ITEMS.map(i => [i.id, i]));

// ===================== 猫の体の寸法（すべての柄・アクセサリーはこれを基準に置く） =====================
const CAT_GEO = {
  TORSO_C: [0, 0.42, 0], TORSO_R: [0.32, 0.27, 0.49],   // 胴体（楕円体）
  HEAD_C: [0, 0.80, 0.50], HEAD_R: [0.36, 0.31, 0.31],   // 頭（楕円体）
  LEG_X: 0.15, LEG_Z: 0.30, LEG_TOP: 0.30,
  TAIL_SEG: 7,
  WHITE: 0xfbf8f2, ORANGE: 0xff9a3c, BLACK: 0x2e2a30, PINK: 0xff8fb1, NOSE: 0xff6f9f,
};
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const _sphereGeo = new THREE.SphereGeometry(1, 24, 16);
// 楕円体の表面の点と法線（dir の方向）
function EllipsoidPoint(r, dir) {
  const d = dir.clone().normalize();
  const t = 1 / Math.sqrt((d.x / r[0]) ** 2 + (d.y / r[1]) ** 2 + (d.z / r[2]) ** 2);
  const p = d.multiplyScalar(t);
  return { p, n: V3(p.x / r[0] ** 2, p.y / r[1] ** 2, p.z / r[2] ** 2).normalize() };
}
// 表面に貼り付ける（ローカルZを法線に合わせる）
function StickOn(mesh, parent, r, dir, lift = 0, spin = 0) {
  const { p, n } = EllipsoidPoint(r, dir);
  mesh.position.copy(p).addScaledVector(n, lift);
  mesh.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
  if (spin) mesh.rotateZ(spin);
  parent.add(mesh); return mesh;
}
// 体に「模様」を描く：表面に沿った薄いふくらみ
function Patch(parent, r, dir, w, h, mat, spin = 0) {
  const m = new THREE.Mesh(_sphereGeo, mat); const t = Math.min(w, h) * 0.3;
  m.scale.set(w, h, t); m.castShadow = true;
  return StickOn(m, parent, r, dir, -t * 0.45, spin);
}
// 平たい形（ハート・星など）
function ShapeGeo(kind, s) {
  const sh = new THREE.Shape();
  if (kind === 'heart') {
    sh.moveTo(0, -0.9 * s); sh.bezierCurveTo(-1.2 * s, -0.1 * s, -1.0 * s, 0.9 * s, 0, 0.45 * s); sh.bezierCurveTo(1.0 * s, 0.9 * s, 1.2 * s, -0.1 * s, 0, -0.9 * s);
  } else { // star
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    sh.closePath();
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: s * 0.25, bevelEnabled: true, bevelThickness: s * 0.08, bevelSize: s * 0.08, bevelSegments: 2 });
  g.center(); return g;
}
function AddShape(parent, kind, s, color, x, y, z) { return Place(Shadow(new THREE.Mesh(ShapeGeo(kind, s), typeof color === 'object' ? color : Mat(color))), parent, x, y, z); }
// 横向きの輪（xz平面）。楕円にもできる
function AddRing(parent, rx, rz, tube, color, y, seg = 32) {
  const m = Shadow(new THREE.Mesh(new THREE.TorusGeometry(1, tube, 8, seg), typeof color === 'object' ? color : Mat(color)));
  m.rotation.x = Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = y; parent.add(m); return m;
}
const Lum = c => { const col = new THREE.Color(c); return 0.299 * col.r + 0.587 * col.g + 0.114 * col.b; };

// ===================== アクセサリーの見た目 =====================
// 頭の原点＝頭の中心（耳の先は y≈0.46、目は z≈0.27, y≈0.07）
// 首の原点＝首輪の中心（xz平面が首輪、+z が前）／背中の原点＝背中のてっぺん／しっぽの原点＝しっぽの先
// ctx.body：体の座標で置きたい物（浮き輪・マントなど）用のグループ
const ACCESSORY_BUILDERS = {
  // ---------------- 頭 ----------------
  hat_crown(g) {
    const c = PALETTE.gold; AddCyl(g, 0.15, 0.16, 0.1, c, 0, 0.33, 0, 24);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI / 2; AddCone(g, 0.035, 0.1, c, Math.cos(a) * 0.13, 0.42, Math.sin(a) * 0.13, 6); AddSphere(g, 0.022, 0xfff3a0, Math.cos(a) * 0.13, 0.48, Math.sin(a) * 0.13); }
    AddSphere(g, 0.035, PALETTE.red, 0, 0.33, 0.155, 1, 1, 0.5); AddSphere(g, 0.025, 0x4a8bff, 0.1, 0.33, 0.115, 1, 1, 0.5); AddSphere(g, 0.025, 0x4a8bff, -0.1, 0.33, 0.115, 1, 1, 0.5);
  },
  hat_silk(g) { const h = NewGroup(g, 0.02, 0.3, 0); h.rotation.z = -0.18; AddCyl(h, 0.2, 0.2, 0.025, PALETTE.black, 0, 0, 0, 24); AddCyl(h, 0.12, 0.13, 0.26, PALETTE.black, 0, 0.14, 0, 24); AddCyl(h, 0.133, 0.133, 0.05, PALETTE.red, 0, 0.05, 0, 24); },
  hat_straw(g) { AddCyl(g, 0.44, 0.44, 0.02, 0xe8cc7a, 0, 0.27, 0, 32); const d = AddSphere(g, 0.21, 0xe8cc7a, 0, 0.3, 0, 1, 0.65, 1); d.castShadow = true; AddCyl(g, 0.212, 0.212, 0.05, PALETTE.red, 0, 0.31, 0, 24); },
  hat_santa(g) {
    AddRing(g, 0.27, 0.25, 0.055, PALETTE.white, 0.24);
    const h = NewGroup(g, 0, 0.26, 0); h.rotation.x = -0.55; AddCone(h, 0.24, 0.42, PALETTE.red, 0, 0.21, 0, 20); AddSphere(h, 0.065, PALETTE.white, 0, 0.43, 0);
  },
  hat_hachimaki(g) {
    AddRing(g, 0.355, 0.305, 0.04, PALETTE.white, 0.17, 40);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32; AddSphere(g, 0.025, PALETTE.red, Math.sin(a) * 0.36, 0.17, Math.cos(a) * 0.31, 1, 1, 0.4).rotation.y = a; }
    for (const s of [-1, 1]) { const t = AddBox(g, 0.05, 0.03, 0.2, PALETTE.white, 0.06 * s, 0.1, -0.4); t.rotation.set(0.5, 0.4 * s, 0); }
  },
  hat_party(g) { const h = NewGroup(g, 0, 0.29, 0.02); h.rotation.z = 0.15; AddCone(h, 0.11, 0.32, 0xff6fa8, 0, 0.16, 0, 20); AddRing(h, 0.075, 0.075, 0.018, PALETTE.yellow, 0.1); AddRing(h, 0.04, 0.04, 0.015, 0x5fd38d, 0.2); AddSphere(h, 0.045, PALETTE.yellow, 0, 0.34, 0); },
  hat_halo(g) { const m = Place(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 10, 32), MatGlow(0xfff27a)), g, 0, 0.56, -0.02); m.rotation.x = Math.PI / 2 - 0.2; },
  hat_devil(g) { for (const s of [-1, 1]) { const h = NewGroup(g, 0.11 * s, 0.27, 0.1); h.rotation.z = -0.45 * s; AddCone(h, 0.045, 0.16, 0xc0203a, 0, 0.08, 0, 12); } },
  hat_flower(g) {
    AddRing(g, 0.32, 0.28, 0.025, 0x3fae5a, 0.24, 40);
    [PALETTE.pink, 0xffffff, PALETTE.yellow, 0xb48cff, 0xff8a3c, PALETTE.pink, 0xffffff].forEach((c, i) => {
      const a = (i - 3) * 0.42, f = NewGroup(g, Math.sin(a) * 0.32, 0.26, Math.cos(a) * 0.28); f.rotation.y = a; f.rotation.x = -0.4;
      for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; AddSphere(f, 0.032, c, Math.cos(b) * 0.04, Math.sin(b) * 0.04, 0, 1, 1, 0.5); }
      AddSphere(f, 0.026, PALETTE.yellow, 0, 0, 0.01, 1, 1, 0.6);
    });
  },
  hat_space(g) {
    Place(new THREE.Mesh(new THREE.SphereGeometry(0.52, 28, 20), new THREE.MeshToonMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.3, depthWrite: false })), g, 0, 0.03, 0.02);
    AddRing(g, 0.4, 0.4, 0.06, PALETTE.white, -0.3); AddCyl(g, 0.012, 0.012, 0.22, 0x9aa3ad, 0.2, 0.62, 0); AddSphere(g, 0.04, PALETTE.red, 0.2, 0.74, 0);
  },
  hat_chonmage(g) {
    // 後頭部の黒髪＋頭の上に前へ倒したまげ
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), Mat(PALETTE.black)); hair.scale.set(1.12, 1, 1.02); hair.position.set(0, 0.02, -0.06); hair.rotation.x = -1.0; g.add(Shadow(hair));
    const k = NewGroup(g, 0, 0.35, -0.04); k.rotation.x = -0.15; AddCyl(k, 0.04, 0.032, 0.26, PALETTE.black, 0, 0, 0.02).rotation.x = Math.PI / 2; AddCyl(k, 0.045, 0.045, 0.03, PALETTE.white, 0, 0, -0.06).rotation.x = Math.PI / 2; AddSphere(k, 0.04, PALETTE.black, 0, -0.01, -0.12);
  },
  hat_chef(g) { AddCyl(g, 0.19, 0.19, 0.12, PALETTE.white, 0, 0.32, 0, 24); for (const [x, z] of [[0, 0], [-0.09, 0.04], [0.09, 0.04], [0, -0.08]]) AddSphere(g, 0.14, PALETTE.white, x, 0.46, z); },
  hat_beret(g) { const b = NewGroup(g, 0.04, 0.29, 0); b.rotation.set(0.1, 0, -0.3); AddSphere(b, 0.27, PALETTE.red, 0, 0, 0, 1, 0.28, 1); AddCyl(b, 0.012, 0.012, 0.07, PALETTE.red, 0, 0.09, 0); },
  hat_banana(g) {
    const b = NewGroup(g, 0, 0.32, 0); b.rotation.y = 0.3;
    for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.2; AddSphere(b, 0.055 - Math.abs(i - 3.5) * 0.004, PALETTE.yellow, Math.sin(a) * 0.26, Math.cos(a) * 0.26 - 0.2, 0); }
    AddSphere(b, 0.025, 0x6b4a3a, Math.sin(0.75) * 0.26, Math.cos(0.75) * 0.26 - 0.2, 0);
  },
  hat_pudding(g) { AddCyl(g, 0.15, 0.15, 0.02, PALETTE.white, 0, 0.3, 0, 24); AddCyl(g, 0.08, 0.11, 0.13, 0xffd86b, 0, 0.375, 0, 24); AddCyl(g, 0.08, 0.08, 0.03, 0x7a3e12, 0, 0.45, 0, 24); AddSphere(g, 0.045, PALETTE.white, 0, 0.48, 0); AddSphere(g, 0.025, PALETTE.red, 0, 0.53, 0); },
  hat_cardboard(g) {
    const c = 0xc8955a; AddBox(g, 0.62, 0.03, 0.56, c, 0, 0.47, -0.02);
    AddBox(g, 0.03, 0.34, 0.56, c, -0.31, 0.3, -0.02); AddBox(g, 0.03, 0.34, 0.56, c, 0.31, 0.3, -0.02); AddBox(g, 0.62, 0.34, 0.03, c, 0, 0.3, -0.3);
    AddBox(g, 0.62, 0.12, 0.03, c, 0, 0.41, 0.26); AddBox(g, 0.2, 0.05, 0.005, PALETTE.white, 0, 0.41, 0.28);
  },
  hat_frog(g) {
    // フードは顔をふさがないよう、頭の上〜後ろだけを覆う
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), Mat(0x5fd35f)); hood.scale.set(1.04, 0.95, 1.0); hood.position.set(0, 0.04, -0.1); hood.rotation.x = -0.75; g.add(Shadow(hood));
    for (const s of [-1, 1]) { AddSphere(g, 0.085, 0x5fd35f, 0.14 * s, 0.38, 0.06); AddSphere(g, 0.06, PALETTE.white, 0.14 * s, 0.4, 0.12); AddSphere(g, 0.03, PALETTE.black, 0.14 * s, 0.41, 0.17); }
  },
  // ---------------- メガネ（目の前 z≈0.33） ----------------
  _Temples(g, color) { for (const s of [-1, 1]) { const t = AddBox(g, 0.012, 0.012, 0.24, color, 0.235 * s, 0.07, 0.2); t.rotation.y = 0.25 * s; } },
  gl_round(g) { for (const s of [-1, 1]) AddTorus(g, 0.075, 0.011, PALETTE.ink, 0.14 * s, 0.07, 0.33); AddBox(g, 0.06, 0.012, 0.012, PALETTE.ink, 0, 0.08, 0.34); this._Temples(g, PALETTE.ink); },
  gl_sun(g) { for (const s of [-1, 1]) { const l = AddSphere(g, 0.085, 0x1a1a24, 0.14 * s, 0.065, 0.33, 1.1, 0.75, 0.25); l.rotation.z = -0.12 * s; } AddBox(g, 0.42, 0.025, 0.02, PALETTE.black, 0, 0.12, 0.34); this._Temples(g, PALETTE.black); },
  gl_heart(g) { for (const s of [-1, 1]) AddShape(g, 'heart', 0.085, 0xff2d75, 0.14 * s, 0.07, 0.34); AddBox(g, 0.05, 0.015, 0.015, 0xff2d75, 0, 0.09, 0.34); this._Temples(g, 0xff2d75); },
  gl_nose(g) { this.gl_round(g); AddSphere(g, 0.065, 0xffb0a0, 0, -0.01, 0.36); for (const s of [-1, 1]) { const m = AddSphere(g, 0.07, PALETTE.black, 0.065 * s, -0.08, 0.33, 1, 0.4, 0.4); m.rotation.z = 0.3 * s; const b = AddBox(g, 0.1, 0.025, 0.02, PALETTE.black, 0.14 * s, 0.17, 0.32); b.rotation.z = -0.15 * s; } },
  gl_mono(g) { AddTorus(g, 0.08, 0.014, PALETTE.gold, 0.14, 0.07, 0.335); const ch = AddCyl(g, 0.004, 0.004, 0.3, PALETTE.gold, 0.25, -0.07, 0.25); ch.rotation.z = 0.5; },
  gl_goggle(g) {
    AddRing(g, 0.385, 0.33, 0.03, 0x6b4a3a, 0.07, 40);
    for (const s of [-1, 1]) { const f = AddCyl(g, 0.085, 0.085, 0.07, 0x6b4a3a, 0.14 * s, 0.07, 0.3); f.rotation.x = Math.PI / 2; Place(new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), MatGlow(0x8fd3ff, 0.85)), g, 0.14 * s, 0.07, 0.337); }
  },
  gl_3d(g) { AddBox(g, 0.44, 0.13, 0.02, PALETTE.white, 0, 0.07, 0.33); AddBox(g, 0.15, 0.085, 0.02, 0xff3040, -0.12, 0.07, 0.34); AddBox(g, 0.15, 0.085, 0.02, 0x2e7dff, 0.12, 0.07, 0.34); this._Temples(g, PALETTE.white); },
  gl_star(g) { for (const s of [-1, 1]) AddShape(g, 'star', 0.1, PALETTE.yellow, 0.14 * s, 0.07, 0.34).rotation.z = 0.2 * s; AddBox(g, 0.05, 0.015, 0.015, PALETTE.yellow, 0, 0.08, 0.34); this._Temples(g, PALETTE.yellow); },
  // ---------------- 首（首輪の平面がxz、前が+z） ----------------
  neck_bell(g) { AddRing(g, 0.2, 0.19, 0.03, PALETTE.red, 0); const b = NewGroup(g, 0, -0.05, 0.2); AddSphere(b, 0.05, PALETTE.gold, 0, 0, 0); AddBox(b, 0.06, 0.008, 0.01, 0x8a6a10, 0, -0.01, 0.045); },
  neck_bow(g) { AddRing(g, 0.2, 0.19, 0.02, PALETTE.red, 0); const b = NewGroup(g, 0, -0.01, 0.21); for (const s of [-1, 1]) { const w = AddCone(b, 0.06, 0.13, PALETTE.red, 0.07 * s, 0, 0, 12); w.rotation.z = Math.PI / 2 * s; w.scale.z = 0.5; } AddSphere(b, 0.035, 0xc01828, 0, 0, 0.01); },
  neck_scarf(g) { AddRing(g, 0.21, 0.2, 0.055, PALETTE.blue, 0); const t = AddBox(g, 0.1, 0.25, 0.03, PALETTE.blue, 0.08, -0.13, 0.18); t.rotation.set(-0.2, 0, 0.25); AddBox(g, 0.1, 0.02, 0.031, PALETTE.white, 0.11, -0.24, 0.2).rotation.z = 0.25; },
  neck_cape(g, ctx) {
    AddRing(g, 0.2, 0.19, 0.025, 0xc0203a, 0);
    // マントは体の座標で背中にかける
    // マントは体の座標で、背中に毛布のようにかぶせる（首元を支点にひらひら）
    const c = NewGroup(ctx.body, 0, ctx.backY - 0.02, ctx.neckZ - 0.05);
    const geo = new THREE.CylinderGeometry(ctx.torsoRX * 1.12, ctx.torsoRX * 1.25, 0.8, 24, 1, true, Math.PI * 0.4, Math.PI * 1.2); // 弧の中心が背中の上に来る
    const cape = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: 0xc0203a, side: THREE.DoubleSide }));
    cape.rotation.x = Math.PI / 2; cape.position.set(0, -(ctx.backY - ctx.torsoY) + 0.02, -0.4); c.add(Shadow(cape));
    g.userData.cape = c;
  },
  neck_bib(g) { const b = AddSphere(g, 0.17, PALETTE.white, 0, -0.1, 0.16, 1, 1.05, 0.25); b.rotation.x = 0.5; const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 32), Mat(0xff8fb1)); t.position.set(0, -0.1, 0.175); t.rotation.x = 0.5; t.scale.y = 1.05; g.add(t); },
  neck_gold(g) { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; AddTorus(g, 0.03, 0.012, i % 2 ? 0xd4a017 : PALETTE.gold, Math.sin(a) * 0.21, 0, Math.cos(a) * 0.2).rotation.y = a + (i % 2) * Math.PI / 2; } const m = AddCyl(g, 0.08, 0.08, 0.025, PALETTE.gold, 0, -0.11, 0.2, 24); m.rotation.x = Math.PI / 2 - 0.4; AddShape(g, 'star', 0.035, 0xfff3a0, 0, -0.11, 0.215).rotation.x = -0.4; },
  neck_ring(g, ctx) { // 浮き輪は胴体のまわり
    const r = NewGroup(ctx.body, 0, ctx.torsoY + 0.02, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const seg = AddSphere(r, 0.13, i % 2 ? PALETTE.white : PALETTE.red, Math.cos(a) * ctx.torsoRX * 1.25, 0, Math.sin(a) * ctx.torsoRZ * 1.15, 1.2, 1, 1.2); seg.rotation.y = -a; }
  },
  neck_collar(g) { const c = Place(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.2, 0.26, 28, 1, true), new THREE.MeshToonMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })), g, 0, 0.13, 0); c.castShadow = true; },
  neck_lei(g) { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; AddSphere(g, 0.055, [PALETTE.pink, PALETTE.yellow, 0xff8a3c, PALETTE.white][i % 4], Math.sin(a) * 0.22, 0, Math.cos(a) * 0.21); } },
  // ---------------- 背中（背中のてっぺんが原点） ----------------
  back_angel(g) { for (const s of [-1, 1]) { const w = NewGroup(g, 0.14 * s, 0.03, 0); w.rotation.set(0, 0.8 * s, 0.45 * s); for (let k = 0; k < 4; k++) AddSphere(w, 0.2 - k * 0.035, PALETTE.white, (0.14 + k * 0.08) * s, 0.06 + k * 0.05, -k * 0.03, 1.2, 0.5, 0.15); (g.userData.wings = g.userData.wings || []).push(w); } },
  back_bat(g) {
    for (const s of [-1, 1]) {
      const w = NewGroup(g, 0.14 * s, 0.04, 0); w.rotation.set(0, 0.8 * s, 0.35 * s); w.scale.setScalar(1.25);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.36, 0.2); sh.quadraticCurveTo(0.3, 0.05, 0.33, -0.04); sh.quadraticCurveTo(0.22, 0, 0.21, -0.1); sh.quadraticCurveTo(0.12, -0.03, 0.08, -0.12); sh.lineTo(0, 0);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.015, bevelEnabled: false }); const m = new THREE.Mesh(geo, MatU(0x4a2a5a)); m.material.side = THREE.DoubleSide; m.scale.x = s; w.add(Shadow(m));
      (g.userData.wings = g.userData.wings || []).push(w);
    }
  },
  back_randoseru(g) { const r = NewGroup(g, 0, 0.1, -0.12); AddBox(r, 0.36, 0.28, 0.2, PALETTE.red, 0, 0, 0); AddBox(r, 0.37, 0.2, 0.21, 0xc01828, 0, 0.05, 0.005); AddBox(r, 0.06, 0.06, 0.02, PALETTE.gold, 0, -0.03, 0.115); for (const s of [-1, 1]) AddTorus(r, 0.12, 0.015, 0x8a1020, 0.14 * s, -0.12, 0.08).rotation.y = Math.PI / 2; },
  back_jet(g) {
    const j = NewGroup(g, 0, 0.12, -0.12); j.rotation.x = -0.35;
    for (const s of [-1, 1]) { AddCyl(j, 0.08, 0.08, 0.36, 0xb8c0c8, 0.1 * s, 0, 0, 16); AddCone(j, 0.08, 0.1, PALETTE.red, 0.1 * s, 0.23, 0, 16); const f = Place(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 10), MatGlow(0xff8a1f)), j, 0.1 * s, -0.29, 0); f.rotation.x = Math.PI; (g.userData.flames = g.userData.flames || []).push(f); }
    AddBox(j, 0.12, 0.2, 0.08, 0x7a848e, 0, 0, 0);
  },
  back_shell(g, ctx) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), Mat(0x3a8a4a)); s.scale.set(ctx.torsoRX * 1.12, 0.24, ctx.torsoRZ * 0.95); s.position.y = -0.1; g.add(Shadow(s));
    for (const [x, z] of [[0, 0], [0.13, 0.2], [-0.13, 0.2], [0.13, -0.2], [-0.13, -0.2], [0, 0.34], [0, -0.34]]) { const p = AddCyl(g, 0.075, 0.075, 0.02, 0x2a6a38, x, 0.13 - Math.abs(z) * 0.18 - Math.abs(x) * 0.25, z, 6); p.rotation.x = z * 0.9; p.rotation.z = -x * 2; }
  },
  back_turtle(g) { const t = NewGroup(g, 0, 0.02, 0); AddSphere(t, 0.12, 0x3a8a4a, 0, 0.05, 0, 1, 0.55, 1.2); AddSphere(t, 0.055, 0x8fd38f, 0, 0.05, 0.16); AddSphere(t, 0.012, PALETTE.black, 0.025, 0.07, 0.205); AddSphere(t, 0.012, PALETTE.black, -0.025, 0.07, 0.205); for (const [x, z] of [[0.09, 0.08], [-0.09, 0.08], [0.09, -0.08], [-0.09, -0.08]]) AddSphere(t, 0.03, 0x8fd38f, x, 0.01, z); },
  back_flag(g) {
    AddCyl(g, 0.014, 0.014, 0.85, PALETTE.ink, 0.08, 0.42, -0.18); AddSphere(g, 0.03, PALETTE.gold, 0.08, 0.86, -0.18);
    const tex = CanvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.fillStyle = '#3b1f2b'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('いたずら中', w / 2, h / 2 + 2); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    f.geometry.translate(0.3, 0, 0); f.position.set(0.08, 0.68, -0.18); g.add(f); g.userData.flag = f;
  },
  // ---------------- しっぽの先 ----------------
  tail_ribbon(g) { for (const s of [-1, 1]) { const c = AddCone(g, 0.06, 0.13, 0xff6fa8, 0.075 * s, 0, 0, 12); c.rotation.z = Math.PI / 2 * s; c.scale.z = 0.5; } AddSphere(g, 0.035, 0xff6fa8, 0, 0, 0); },
  tail_bell(g) { AddRing(g, 0.05, 0.05, 0.012, PALETTE.red, -0.02); AddSphere(g, 0.055, PALETTE.gold, 0, -0.08, 0); },
  tail_fire(g) { for (let i = 0; i < 3; i++) { const c = Place(new THREE.Mesh(new THREE.ConeGeometry(0.07 - i * 0.015, 0.24 - i * 0.04, 10), MatGlow([0xff5a1f, 0xff9a1f, 0xffe066][i])), g, 0, 0.1 + i * 0.02, 0); (g.userData.flames = g.userData.flames || []).push(c); } },
  tail_star(g) { g.userData.spin = AddShape(g, 'star', 0.1, PALETTE.yellow, 0, 0.1, 0); },
  tail_balloon(g) { AddCyl(g, 0.004, 0.004, 0.6, PALETTE.white, 0, 0.3, 0); AddSphere(g, 0.15, PALETTE.red, 0, 0.72, 0, 1, 1.15, 1); AddCone(g, 0.025, 0.04, PALETTE.red, 0, 0.56, 0, 8).rotation.x = Math.PI; },
  tail_fish(g) { const f = NewGroup(g, 0, 0.02, 0); AddBox(f, 0.02, 0.02, 0.28, PALETTE.white, 0, 0, -0.1); for (let i = 0; i < 4; i++) AddBox(f, 0.14, 0.015, 0.015, PALETTE.white, 0, 0, -0.05 - i * 0.05); AddSphere(f, 0.045, PALETTE.white, 0, 0, 0.05, 1, 0.8, 1.2); AddCone(f, 0.06, 0.08, PALETTE.white, 0, 0, -0.27, 3).rotation.x = -Math.PI / 2; },
};

// ===================== 猫モデル（見た目とアニメ） =====================
class CatModel {
  constructor(parent) {
    const G = CAT_GEO;
    this.Root = NewGroup(parent);
    this._scaleGroup = NewGroup(this.Root); this.Body = NewGroup(this._scaleGroup);
    // 部位ごとに個別マテリアル（柄で塗り分ける）
    const names = ['head', 'body', 'leg', 'legLow', 'paw', 'earL', 'earR', 'muzzle', 'belly', 'tailA', 'tailB', 'tip', 'mark'];
    this._m = {}; for (const n of names) this._m[n] = MatU(0xffa94d);
    const m = this._m;
    // 胴体
    this._torso = NewGroup(this.Body, ...G.TORSO_C);
    const tor = new THREE.Mesh(_sphereGeo, m.body); tor.scale.set(...G.TORSO_R); this._torso.add(Shadow(tor));
    const bel = new THREE.Mesh(_sphereGeo, m.belly); bel.scale.set(G.TORSO_R[0] * 0.8, G.TORSO_R[1] * 0.7, G.TORSO_R[2] * 0.88); bel.position.set(0, -0.06, 0.02); this._torso.add(Shadow(bel));
    this._torsoDeco = NewGroup(this._torso);
    // 頭
    this.Head = NewGroup(this.Body, ...G.HEAD_C);
    const hd = new THREE.Mesh(_sphereGeo, m.head); hd.scale.set(...G.HEAD_R); this.Head.add(Shadow(hd));
    for (const s of [-1, 1]) AddSphere(this.Head, 0.1, m.muzzle, 0.065 * s, -0.1, 0.24, 1.1, 0.85, 0.8);
    AddSphere(this.Head, 0.07, m.muzzle, 0, -0.17, 0.22, 1.2, 0.7, 0.8);
    AddSphere(this.Head, 0.032, CAT_GEO.NOSE, 0, -0.05, 0.315, 1.3, 0.9, 0.8);
    for (const s of [-1, 1]) {
      const mo = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), Mat(PALETTE.ink)); mo.position.set(0.03 * s, -0.1, 0.33); mo.rotation.set(0, 0, Math.PI); this.Head.add(mo);
      for (const dy of [-0.02, 0.02]) { const w = AddBox(this.Head, 0.2, 0.008, 0.008, PALETTE.ink, 0.22 * s, -0.09 + dy, 0.24); w.rotation.z = dy * 6 * s; w.rotation.y = -0.35 * s; }
      // 耳：外側は毛の色、内側はピンク
      const ear = NewGroup(this.Head, 0.19 * s, 0.22, 0.02); ear.rotation.z = -0.38 * s;
      AddCone(ear, 0.115, 0.22, s < 0 ? m.earL : m.earR, 0, 0.1, 0, 4).rotation.y = Math.PI / 4;
      const inner = AddCone(ear, 0.07, 0.15, CAT_GEO.PINK, 0, 0.08, 0.045, 4); inner.rotation.y = Math.PI / 4; inner.scale.z = 0.5;
    }
    this._headDeco = NewGroup(this.Head);
    this._eyes = NewGroup(this.Head);
    // 足
    this._legs = [];
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const p = NewGroup(this.Body, G.LEG_X * sx, G.LEG_TOP, G.LEG_Z * sz); p.userData.baseZ = G.LEG_Z * sz;
      AddCyl(p, 0.072, 0.07, 0.2, m.leg, 0, -0.1, 0); AddCyl(p, 0.07, 0.07, 0.07, m.legLow, 0, -0.235, 0);
      AddSphere(p, 0.085, m.paw, 0, -0.285, 0.025, 1, 0.65, 1.25);
      this._legs.push(p);
    }
    // しっぽ
    this._tail = []; for (let i = 0; i < G.TAIL_SEG; i++) this._tail.push(AddSphere(this.Body, 0.078 - i * 0.004, i === G.TAIL_SEG - 1 ? m.tip : (i % 2 ? m.tailB : m.tailA), 0, 0, 0));
    // アクセサリー
    this._accBody = NewGroup(this.Body);
    this._anchors = { hat: NewGroup(this.Head), glasses: NewGroup(this.Head), neck: NewGroup(this.Body), back: NewGroup(this.Body), tail: NewGroup(this.Body) };
    this._time = Math.random() * 10; this._sleep = false; this._rainbow = false; this._pupils = []; this._spin = [];
    this.ApplyLook(DEFAULT_EQUIP);
  }
  SetSleep(v) { this._sleep = v; }
  ApplyLook(equip) {
    const get = slot => ITEM_BY_ID[equip[slot]] || ITEM_BY_ID[DEFAULT_EQUIP[slot]];
    const fur = get('fur'), body = get('body'), G = CAT_GEO;
    this._fur = fur; this._rainbow = !!fur.rainbow;
    // 体型
    const t = body.torso || [1, 1, 1], len = body.length || 1;
    this._torso.scale.set(t[0], t[1], t[2] * len);
    this._scaleGroup.scale.setScalar(body.root || 1);
    const rz = G.TORSO_R[2] * t[2] * len, ry = G.TORSO_R[1] * t[1];
    this.Head.scale.setScalar(body.head || 1);
    this.Head.position.set(0, G.HEAD_C[1] + (ry - G.TORSO_R[1]) * 0.6, G.HEAD_C[2] + (rz - G.TORSO_R[2]));
    this._legs.forEach(l => { l.position.z = l.userData.baseZ * len * t[2]; });
    this._tailBaseZ = -rz + 0.02; this._tailBaseY = G.TORSO_C[1] + ry * 0.45;
    // 首輪：頭と胴の間で首の向きに傾ける。背中：胴体のてっぺん
    const hs = body.head || 1;
    this._anchors.neck.position.set(0, this.Head.position.y - 0.25 * hs, this.Head.position.z - 0.12 * hs); this._anchors.neck.rotation.x = 0.75; this._anchors.neck.scale.setScalar(hs);
    this._anchors.back.position.set(0, G.TORSO_C[1] + ry, -0.04 * len);
    this._anchors.tail.scale.setScalar(1.4); // しっぽの先の飾りは小さく見えやすいので大きめに
    this._ctx = { body: this._accBody, backY: G.TORSO_C[1] + ry, neckZ: this.Head.position.z - 0.12, torsoY: G.TORSO_C[1], torsoRX: G.TORSO_R[0] * t[0], torsoRZ: rz };
    this._ApplyPattern(get('pattern').id, fur);
    this._BuildEyes(get('eyes').id);
    // アクセサリー（作り直す）
    while (this._accBody.children.length) this._accBody.remove(this._accBody.children[0]);
    for (const slot of ['hat', 'glasses', 'neck', 'back', 'tail']) {
      const a = this._anchors[slot]; while (a.children.length) a.remove(a.children[0]); a.userData = {};
      const fn = ACCESSORY_BUILDERS[get(slot).id];
      if (fn) { const g = NewGroup(a); fn.call(ACCESSORY_BUILDERS, g, this._ctx); a.userData = g.userData; }
    }
    this.AuraId = get('aura').id;
  }
  // ---- 柄：部位の色分け＋模様 ----
  _ApplyPattern(id, fur) {
    const G = CAT_GEO, W = G.WHITE, F = fur.fur, L = fur.belly, M = fur.mark;
    const P = Lum(F) > 0.6 ? M : F; // 明るい毛色の時は模様に濃い色を使う（白地に映えるように）
    const dark = Lum(F) > 0.75 ? M : F;
    const set = (o) => { for (const [k, v] of Object.entries(o)) this._m[k].color.setHex(v); };
    // 標準の塗り分け
    set({ head: F, body: F, leg: F, legLow: F, paw: L, earL: F, earR: F, muzzle: L, belly: L, tailA: F, tailB: F, tip: F, mark: M });
    for (const gr of [this._torsoDeco, this._headDeco]) while (gr.children.length) gr.remove(gr.children[0]);
    const TR = G.TORSO_R, HR = G.HEAD_R, mk = this._m.mark;
    const torsoPatch = (dir, w, h, mat, spin) => Patch(this._torsoDeco, TR, dir, w, h, mat, spin);
    const headPatch = (dir, w, h, mat, spin) => Patch(this._headDeco, HR, dir, w, h, mat, spin);
    switch (id) {
      case 'pat_stripe': { // しましま：背中を横切る帯＋額のM字＋しっぽのしま
        mk.color.setHex(M);
        for (const z of [-0.3, -0.12, 0.06, 0.24]) {
          const k = Math.sqrt(1 - (z / TR[2]) ** 2), arc = new THREE.Mesh(new THREE.TorusGeometry(1, 0.075, 6, 24, Math.PI * 0.7), mk);
          arc.scale.set(TR[0] * k * 1.0, TR[1] * k * 1.0, 0.5); arc.rotation.z = Math.PI * 0.15; arc.position.set(0, 0, z); this._torsoDeco.add(Shadow(arc));
        }
        for (const [x, rz] of [[-0.26, 0.3], [0, 0], [0.26, -0.3]]) headPatch(V3(x, 0.75, 0.62), 0.016, 0.06, mk, rz); // 額のM字
        set({ tailB: M, tip: M });
        break;
      }
      case 'pat_none': break;
      case 'pat_spots': { // ぶち：白地に毛色のまだら
        set({ head: W, body: W, leg: W, legLow: W, paw: W, muzzle: W, belly: W, earL: P, earR: P, tailA: P, tailB: P, tip: P });
        mk.color.setHex(P);
        torsoPatch(V3(0.3, 0.7, 0.3), 0.2, 0.16, mk, 0.4); torsoPatch(V3(-0.5, 0.6, -0.4), 0.22, 0.17, mk, -0.3); torsoPatch(V3(0.6, 0.3, -0.6), 0.16, 0.13, mk, 0.2);
        headPatch(V3(-0.55, 0.55, 0.45), 0.17, 0.15, mk, 0.3);
        break;
      }
      case 'pat_hachi': { // ハチワレ：頭と背中は毛色、顔の真ん中が「ハ」の字に白く割れる。胸・足先は白
        set({ head: dark, body: dark, leg: dark, legLow: W, paw: W, earL: dark, earR: dark, muzzle: W, belly: W, tailA: dark, tailB: dark, tip: dark });
        mk.color.setHex(W);
        headPatch(V3(0, 0.16, 1), 0.035, 0.06, mk); headPatch(V3(0, 0.05, 1), 0.07, 0.075, mk); headPatch(V3(0, -0.08, 1), 0.12, 0.09, mk); headPatch(V3(0, -0.22, 1), 0.17, 0.1, mk);
        torsoPatch(V3(0, -0.1, 1), 0.2, 0.2, mk); // 白い胸
        break;
      }
      case 'pat_socks': set({ legLow: W, paw: W }); break;
      case 'pat_calico': { // 三毛：白地にオレンジと黒のぶち
        const O = MatU(G.ORANGE), K = MatU(G.BLACK);
        set({ head: W, body: W, leg: W, legLow: W, paw: W, muzzle: W, belly: W, earL: G.ORANGE, earR: G.BLACK, tailA: G.ORANGE, tailB: G.BLACK, tip: G.BLACK });
        torsoPatch(V3(0.4, 0.7, 0.4), 0.22, 0.17, O, 0.3); torsoPatch(V3(-0.4, 0.7, -0.3), 0.2, 0.17, K, -0.4); torsoPatch(V3(0.5, 0.4, -0.6), 0.15, 0.12, K, 0.2); torsoPatch(V3(-0.6, 0.3, 0.3), 0.15, 0.12, O, 0);
        headPatch(V3(-0.5, 0.6, 0.55), 0.14, 0.12, O, 0.3); headPatch(V3(0.45, 0.85, -0.1), 0.15, 0.1, K, -0.2);
        break;
      }
      case 'pat_cow': { // うし柄：白地に大きな黒ぶち
        const K = MatU(G.BLACK);
        set({ head: W, body: W, leg: W, legLow: W, paw: W, muzzle: W, belly: W, earL: G.BLACK, earR: G.BLACK, tailA: W, tailB: G.BLACK, tip: G.BLACK });
        torsoPatch(V3(0.5, 0.6, 0.2), 0.25, 0.2, K, 0.5); torsoPatch(V3(-0.5, 0.5, -0.4), 0.26, 0.2, K, -0.3); torsoPatch(V3(0.2, 0.8, -0.6), 0.18, 0.15, K, 0);
        headPatch(V3(0.5, 0.45, 0.6), 0.15, 0.13, K, 0.3);
        break;
      }
      case 'pat_heart': { // ハート柄：両脇とおでこにハート
        const hc = Lum(F) > 0.6 ? 0xe0245e : 0xff4f8b;
        for (const s of [-1, 1]) { const h = new THREE.Mesh(ShapeGeo('heart', 0.1), Mat(hc)); StickOn(h, this._torsoDeco, TR, V3(s, 0.35, 0.05), 0.01); }
        const fh = new THREE.Mesh(ShapeGeo('heart', 0.045), Mat(hc)); StickOn(fh, this._headDeco, HR, V3(0, 0.62, 0.8), 0.006);
        break;
      }
      case 'pat_star': { // 星柄：背中と脇に星
        const sc = Lum(F) > 0.6 ? 0xffffff : 0xffe066;
        for (const [x, y, z, s] of [[0, 1, 0.2, 0.1], [0.2, 1, -0.25, 0.08], [-0.25, 1, -0.05, 0.085], [1, 0.4, 0.1, 0.09], [-1, 0.4, -0.15, 0.09]]) { const st = new THREE.Mesh(ShapeGeo('star', s), Mat(sc)); StickOn(st, this._torsoDeco, TR, V3(x, y, z), 0.01, z * 3); }
        break;
      }
      default: break;
    }
  }
  // ---- 目（頭の表面に貼る） ----
  _BuildEyes(id) {
    const e = this._eyes; while (e.children.length) e.remove(e.children[0]);
    this._pupils = []; this._spin = [];
    const HR = CAT_GEO.HEAD_R;
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); StickOn(g, e, HR, V3(0.42 * s, 0.22, 0.88), -0.012);
      const white = () => AddSphere(g, 0.085, PALETTE.white, 0, 0, 0, 1, 1.08, 0.55);
      const pupil = (r, c, sx = 1, sy = 1) => { const p = AddSphere(g, r, c, 0, 0, 0.032, sx, sy, 0.45); p.userData.base = [0, 0]; p.userData.side = s; this._pupils.push(p); return p; };
      const shine = () => { AddSphere(g, 0.017, PALETTE.white, 0.022, 0.03, 0.055, 1, 1, 0.5); };
      switch (id) {
        case 'eye_kira': white(); pupil(0.062, 0x2e6bd6, 1, 1.1); AddSphere(g, 0.03, PALETTE.white, 0.02, 0.03, 0.06, 1, 1, 0.4); AddSphere(g, 0.014, PALETTE.white, -0.025, -0.03, 0.06, 1, 1, 0.4); break;
        case 'eye_thin': { const a = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 6, 16, Math.PI), Mat(PALETTE.ink)); a.position.set(0, -0.02, 0.01); g.add(a); break; } // ^ ^
        case 'eye_heart': { white(); const h = new THREE.Mesh(ShapeGeo('heart', 0.05), Mat(0xff2d75)); h.position.z = 0.04; g.add(h); h.userData.base = [0, 0]; h.userData.side = s; this._pupils.push(h); break; }
        case 'eye_guru': { white(); for (const r of [0.055, 0.03]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.009, 6, 20, Math.PI * 1.6), Mat(PALETTE.ink)); t.position.z = 0.04; g.add(t); this._spin.push(t); } break; }
        case 'eye_jito': { white(); pupil(0.046, PALETTE.ink).position.y = -0.02; this._pupils[this._pupils.length - 1].userData.base = [0, -0.02];
          const lid = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), this._m.head); lid.scale.set(1, 0.6, 0.6); lid.rotation.x = -0.25; lid.position.set(0, 0.005, 0.005); g.add(lid); break; }
        case 'eye_glow': AddSphere(g, 0.095, PALETTE.ink, 0, 0, -0.004, 1, 1.08, 0.5); Place(new THREE.Mesh(_sphereGeo, MatGlow(0xd4ff3a)), g, 0, 0, 0.004).scale.set(0.08, 0.087, 0.045); AddBox(g, 0.022, 0.12, 0.01, PALETTE.black, 0, 0, 0.05); break;
        default: white(); pupil(0.052, PALETTE.ink); shine();
      }
    }
  }
  // s: { moving, holding, cute, swipe, airborne, squash }
  Animate(dt, s = {}) {
    this._time += dt; const t = this._time;
    if (this._rainbow) for (const k of ['head', 'body', 'leg', 'legLow', 'earL', 'earR', 'tailA']) this._m[k].color.setHSL((t * 0.15 + (k === 'head' ? 0.05 : 0)) % 1, 0.8, 0.65);
    const sy = s.airborne ? 1.2 : (s.squash || 1);
    this.Body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    const swing = s.moving ? Math.sin(t * 16) * 0.7 : 0;
    this._legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3) ? swing : -swing; });
    if (s.holding) { this.Body.rotation.z = Math.sin(t * 30) * 0.15; this._legs[0].rotation.x = -1.2 + Math.sin(t * 40) * 0.6; this._legs[1].rotation.x = -1.2 - Math.sin(t * 40) * 0.6; }
    else if (s.cute) { this.Body.rotation.z += (Math.PI * 0.85 - this.Body.rotation.z) * 0.3; this._legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + i) * 0.6; }); }
    else this.Body.rotation.z *= 0.8;
    if (s.swipe) this._legs[1].rotation.x = -1.8;
    this.Body.position.y = s.cute ? 0.5 : (this._sleep ? -0.18 : 0);
    if (this._sleep) { this._legs.forEach(l => { l.rotation.x = 1.4; }); this.Head.rotation.x = 0.35; this.Body.scale.y *= 1 + Math.sin(t * 2) * 0.03; }
    // 黒目キョロキョロ
    this._pupils.forEach(p => { p.position.x = p.userData.base[0] + Math.sin(t * 3 + p.userData.side) * 0.018; p.position.y = p.userData.base[1] + Math.cos(t * 2.3) * 0.014; });
    this._spin.forEach((p, i) => { p.rotation.z = t * (i ? -10 : 8); });
    // しっぽ：根元から上にくるんと
    const n = this._tail.length;
    this._tail.forEach((seg, i) => {
      const k = i / (n - 1), wag = Math.sin(t * (s.moving ? 10 : 4) - i * 0.6) * 0.06 * (i + 1);
      seg.position.set(wag, this._tailBaseY + k * 0.5 + Math.sin(k * 2.2) * 0.05, this._tailBaseZ - k * 0.22 - Math.sin(k * 3) * 0.06);
    });
    this._anchors.tail.position.copy(this._tail[n - 1].position);
    // アクセサリーの動き
    const A = this._anchors;
    (A.back.userData.wings || []).forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (0.8 + Math.sin(t * 10) * 0.3); });
    (A.back.userData.flames || []).concat(A.tail.userData.flames || []).forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 22 + i) * 0.3; });
    if (A.tail.userData.spin) A.tail.userData.spin.rotation.y = t * 4;
    if (A.neck.userData.cape) A.neck.userData.cape.rotation.x = -(s.moving ? 0.25 : 0.02) - Math.abs(Math.sin(t * 6)) * (s.moving ? 0.1 : 0.03); // 走るとなびく
    if (A.back.userData.flag) A.back.userData.flag.rotation.y = Math.sin(t * 5) * 0.3;
  }
}

// ===================== オーラ（移動時に出るパーティクル） =====================
class AuraEmitter {
  constructor(scene) { this._scene = scene; this._list = []; this._timer = 0; }
  _Make(id) {
    const g = new THREE.Group();
    switch (id) {
      case 'aura_kira': Place(new THREE.Mesh(new THREE.OctahedronGeometry(0.07), MatGlow(0xfff27a)), g, 0, 0, 0); break;
      case 'aura_heart': AddSphere(g, 0.05, 0xff4f8b, -0.035, 0.02, 0); AddSphere(g, 0.05, 0xff4f8b, 0.035, 0.02, 0); AddCone(g, 0.07, 0.08, 0xff4f8b, 0, -0.04, 0, 4).rotation.z = Math.PI; break;
      case 'aura_fire': Place(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6), MatGlow(Pick([0xff5a1f, 0xff9a1f, 0xffe066]))), g, 0, 0, 0); break;
      case 'aura_leaf': AddSphere(g, 0.07, Pick([0x5fd38d, 0x3fae5a, 0xa8e06a]), 0, 0, 0, 1, 0.2, 0.5); break;
      case 'aura_bubble': Place(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshToonMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.5 })), g, 0, 0, 0); break;
      case 'aura_money': AddBox(g, 0.2, 0.01, 0.1, 0x7fbf6a, 0, 0, 0); break;
      case 'aura_note': AddSphere(g, 0.045, PALETTE.ink, 0, 0, 0, 1.2, 1, 1); AddBox(g, 0.012, 0.14, 0.012, PALETTE.ink, 0.045, 0.07, 0); break;
      default: return null;
    }
    return g;
  }
  Update(dt, id, pos, emitting) {
    this._timer -= dt;
    if (emitting && id !== 'aura_none' && this._timer <= 0) {
      this._timer = PARAMS.AURA_INTERVAL; const g = this._Make(id);
      if (g) { g.position.set(pos.x + Rand(-0.25, 0.25), pos.y + Rand(0.2, 0.8), pos.z + Rand(-0.25, 0.25)); this._scene.add(g); this._list.push({ g, life: PARAMS.AURA_LIFE, v: new THREE.Vector3(Rand(-0.3, 0.3), Rand(0.6, 1.2), Rand(-0.3, 0.3)), spin: Rand(-4, 4) }); }
    }
    for (let i = this._list.length - 1; i >= 0; i--) {
      const p = this._list[i]; p.life -= dt; p.g.position.addScaledVector(p.v, dt); p.g.rotation.y += p.spin * dt; p.g.scale.setScalar(Math.max(0.01, p.life / PARAMS.AURA_LIFE));
      if (p.life <= 0) { this._scene.remove(p.g); this._list.splice(i, 1); }
    }
  }
  Clear() { this._list.forEach(p => this._scene.remove(p.g)); this._list = []; }
}

// ===================== 操作する猫 =====================
class CatController {
  constructor(scene, colliders, bounds) {
    this.Model = new CatModel(scene); this.Model.ApplyLook(Save.Data.Equip);
    this._cols = colliders; this._bounds = bounds; this.Pos = new THREE.Vector3(); this.Aura = new AuraEmitter(scene);
  }
  Reset(start) {
    this.Pos.set(start[0], 0, start[1]); this._vy = 0; this._onGround = true; this._yaw = Math.PI; this._squash = 1;
    this.IsHolding = false; this._cuteTimer = 0; this.CuteCooldown = 0; this._swipeTimer = 0;
    this.Carrying = null; this.InBox = false; this.IsMoving = false;
    this.PaintTimer = 0; this.PaintColor = 0x000000; this._printDist = 0; this._printSide = 1; this.PrintsLeft = 0;
  }
  get Forward() { return new THREE.Vector3(Math.sin(this._yaw), 0, Math.cos(this._yaw)); }
  get Yaw() { return this._yaw; }
  get IsCute() { return this._cuteTimer > 0; }
  get OnGround() { return this._onGround; }
  get MouthPos() { const f = this.Forward; return new THREE.Vector3(this.Pos.x + f.x * 0.82, this.Pos.y + 0.62, this.Pos.z + f.z * 0.82); }
  StartCute() { this._cuteTimer = PARAMS.CUTE_DURATION; this.CuteCooldown = PARAMS.CUTE_COOLDOWN; AudioMgr.PlayCatVoice(); }
  Swipe() { this._swipeTimer = 0.35; }
  // 家具への侵入判定（すでに埋まっている場合は外へ向かう移動だけ許可）
  _Blocked(nx, nz) {
    const r = PARAMS.CAT_RADIUS;
    for (const f of this._cols) {
      if (this.Pos.y >= f.h - PARAMS.STEP_TOLERANCE) continue;
      const hw = f.w / 2 + r, hd = f.d / 2 + r;
      if (!(Math.abs(nx - f.x) < hw && Math.abs(nz - f.z) < hd)) continue;
      if (!(Math.abs(this.Pos.x - f.x) < hw && Math.abs(this.Pos.z - f.z) < hd)) return true;
      const depth = (x, z) => Math.max(Math.abs(x - f.x) / hw, Math.abs(z - f.z) / hd);
      if (depth(nx, nz) < depth(this.Pos.x, this.Pos.z)) return true;
    }
    return false;
  }
  _GroundHeight() {
    let g = 0; const m = 0.06;
    for (const f of this._cols) if (Math.abs(this.Pos.x - f.x) < f.w / 2 + m && Math.abs(this.Pos.z - f.z) < f.d / 2 + m && this.Pos.y >= f.h - PARAMS.STEP_TOLERANCE) g = Math.max(g, f.h);
    return g;
  }
  Update(dt, moveDir, wantJump) {
    this.JustJumped = false; this.JustLanded = false; // 演出用
    const busy = this.IsHolding || this._cuteTimer > 0;
    const moving = moveDir.lengthSq() > 0.01 && !busy;
    this.IsMoving = moving;
    if (moving) {
      this._yaw = LerpAngle(this._yaw, Math.atan2(moveDir.x, moveDir.z), Math.min(1, dt * 12));
      const step = PARAMS.CAT_SPEED * (this.InBox ? PARAMS.BOX_SPEED_MUL : 1) * dt;
      const nx = Clamp(this.Pos.x + moveDir.x * step, -this._bounds[0], this._bounds[0]);
      if (!this._Blocked(nx, this.Pos.z)) this.Pos.x = nx;
      const nz = Clamp(this.Pos.z + moveDir.z * step, -this._bounds[1], this._bounds[1]);
      if (!this._Blocked(this.Pos.x, nz)) this.Pos.z = nz;
    }
    if (wantJump && this._onGround && !busy && !this.InBox) { this._vy = PARAMS.CAT_JUMP; this._onGround = false; this._squash = 0.6; Sfx.Jump(); this.JustJumped = true; }
    const ground = this._GroundHeight();
    this._vy -= PARAMS.GRAVITY * dt; this.Pos.y += this._vy * dt;
    if (this.Pos.y <= ground) { if (!this._onGround) { this._squash = 0.65; this.JustLanded = this._vy < -3; } this.Pos.y = ground; this._vy = 0; this._onGround = true; }
    else if (this.Pos.y > ground + 0.05) this._onGround = false;
    this._cuteTimer = Math.max(0, this._cuteTimer - dt); this.CuteCooldown = Math.max(0, this.CuteCooldown - dt);
    this._swipeTimer = Math.max(0, this._swipeTimer - dt);
    this._squash += (1 - this._squash) * Math.min(1, dt * 8);
    // 見た目
    const m = this.Model;
    m.Root.position.copy(this.Pos); m.Root.rotation.y = this._yaw; m.Root.visible = !this.InBox; // 箱の中では完全に隠れる
    m.Animate(dt, { moving, holding: this.IsHolding, cute: this._cuteTimer > 0, swipe: this._swipeTimer > 0, airborne: !this._onGround, squash: this._squash });
    this.Aura.Update(dt, m.AuraId, this.Pos, moving && !this.InBox);
  }
  // 足あとスタンプ：一定距離ごとに足あとを置く。置いたら true
  StepPrint(dt, root) {
    if (this.PaintTimer <= 0) return false;
    this.PaintTimer -= dt;
    if (!this.IsMoving || !this._onGround || this.PrintsLeft <= 0) return false;
    this._printDist += PARAMS.CAT_SPEED * dt;
    if (this._printDist < PARAMS.PRINT_STEP) return false;
    this._printDist = 0; this._printSide *= -1; this.PrintsLeft--;
    const side = new THREE.Vector3(Math.cos(this._yaw), 0, -Math.sin(this._yaw)).multiplyScalar(0.12 * this._printSide);
    const g = NewGroup(root, this.Pos.x + side.x, this.Pos.y + 0.015, this.Pos.z + side.z); g.rotation.y = this._yaw;
    const mat = Mat(this.PaintColor);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), mat); pad.rotation.x = -Math.PI / 2; g.add(pad);
    for (let i = 0; i < 3; i++) { const toe = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), mat); toe.rotation.x = -Math.PI / 2; toe.position.set((i - 1) * 0.05, 0, 0.09); g.add(toe); }
    return true;
  }
}
