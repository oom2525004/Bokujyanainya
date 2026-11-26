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

// ===================== アクセサリーの見た目 =====================
const ACCESSORY_BUILDERS = {
  // 頭（原点＝頭の中心）
  hat_crown(g) { const c = PALETTE.gold; AddCyl(g, 0.2, 0.22, 0.14, c, 0, 0.38, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; AddCone(g, 0.05, 0.12, c, Math.cos(a) * 0.19, 0.5, Math.sin(a) * 0.19, 4); } AddSphere(g, 0.05, PALETTE.red, 0, 0.4, 0.21); },
  hat_silk(g) { AddCyl(g, 0.34, 0.34, 0.03, PALETTE.black, 0, 0.32, 0); AddCyl(g, 0.2, 0.2, 0.38, PALETTE.black, 0, 0.52, 0); AddCyl(g, 0.205, 0.205, 0.07, PALETTE.red, 0, 0.38, 0); },
  hat_straw(g) { AddCyl(g, 0.5, 0.5, 0.03, 0xe8cc7a, 0, 0.3, 0); AddSphere(g, 0.24, 0xe8cc7a, 0, 0.32, 0, 1, 0.6, 1); AddCyl(g, 0.245, 0.245, 0.06, PALETTE.red, 0, 0.36, 0); },
  hat_santa(g) { const c = AddCone(g, 0.25, 0.5, PALETTE.red, 0, 0.55, -0.05); c.rotation.x = -0.4; AddTorus(g, 0.25, 0.06, PALETTE.white, 0, 0.32, 0).rotation.x = Math.PI / 2; AddSphere(g, 0.07, PALETTE.white, 0, 0.72, -0.25); },
  hat_hachimaki(g) { AddTorus(g, 0.36, 0.05, PALETTE.white, 0, 0.12, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) AddSphere(g, 0.035, PALETTE.red, Math.cos(i) * 0.37, 0.12, Math.sin(i) * 0.37); AddCone(g, 0.05, 0.2, PALETTE.white, 0.1, 0.15, -0.42).rotation.x = 1.5; },
  hat_party(g) { const c = AddCone(g, 0.16, 0.42, 0xff6fa8, 0, 0.5, 0); c.rotation.z = 0.2; AddSphere(g, 0.06, PALETTE.yellow, -0.08, 0.72, 0); AddTorus(g, 0.13, 0.02, PALETTE.yellow, 0, 0.42, 0).rotation.x = Math.PI / 2; },
  hat_halo(g) { Place(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 24), MatGlow(0xfff27a)), g, 0, 0.58, 0).rotation.x = Math.PI / 2; },
  hat_devil(g) { for (const s of [-1, 1]) { const h = AddCone(g, 0.07, 0.22, 0xc0203a, 0.14 * s, 0.4, 0.08); h.rotation.z = -0.4 * s; } },
  hat_flower(g) { AddTorus(g, 0.3, 0.03, 0x3fae5a, 0, 0.27, 0).rotation.x = Math.PI / 2; [PALETTE.pink, PALETTE.yellow, PALETTE.white, 0xff8a3c, 0xb48cff, PALETTE.pink, PALETTE.yellow, PALETTE.white].forEach((c, i) => { const a = i / 8 * Math.PI * 2; AddSphere(g, 0.07, c, Math.cos(a) * 0.3, 0.29, Math.sin(a) * 0.3); }); },
  hat_space(g) { Place(new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 16), new THREE.MeshToonMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35 })), g, 0, 0.05, 0); AddTorus(g, 0.4, 0.05, PALETTE.white, 0, -0.32, 0).rotation.x = Math.PI / 2; AddCyl(g, 0.01, 0.01, 0.3, PALETTE.gray, 0.2, 0.62, 0); AddSphere(g, 0.04, PALETTE.red, 0.2, 0.78, 0); },
  hat_chonmage(g) { AddSphere(g, 0.3, 0xf6d8c8, 0, 0.22, 0, 1.05, 0.4, 1); AddCyl(g, 0.04, 0.04, 0.3, PALETTE.black, 0, 0.4, -0.02).rotation.x = Math.PI / 2; },
  hat_chef(g) { AddCyl(g, 0.2, 0.2, 0.2, PALETTE.white, 0, 0.38, 0); AddSphere(g, 0.26, PALETTE.white, 0, 0.58, 0, 1, 0.7, 1); },
  hat_beret(g) { const b = AddSphere(g, 0.3, PALETTE.red, 0.05, 0.3, 0, 1, 0.3, 1); b.rotation.z = -0.25; AddCyl(g, 0.015, 0.015, 0.06, PALETTE.red, 0.05, 0.42, 0); },
  hat_banana(g) { for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.25; AddSphere(g, 0.065, PALETTE.yellow, Math.sin(a) * 0.3, 0.36 + Math.cos(a) * 0.05, 0, 1, 1, 1); } AddSphere(g, 0.03, 0x6b4a3a, 0.21, 0.4, 0); },
  hat_pudding(g) { AddCyl(g, 0.18, 0.13, 0.12, 0xffd86b, 0, 0.36, 0); AddCyl(g, 0.13, 0.13, 0.04, 0x7a3e12, 0, 0.44, 0); AddSphere(g, 0.05, PALETTE.white, 0, 0.48, 0); AddSphere(g, 0.03, PALETTE.red, 0, 0.53, 0); },
  hat_cardboard(g) { const c = 0xc8955a; AddBox(g, 0.62, 0.04, 0.62, c, 0, 0.32, 0); for (const s of [-1, 1]) { AddBox(g, 0.62, 0.25, 0.03, c, 0, 0.2, 0.31 * s); AddBox(g, 0.03, 0.25, 0.62, c, 0.31 * s, 0.2, 0); } },
  hat_frog(g) { AddSphere(g, 0.34, 0x5fd35f, 0, 0.12, -0.02, 1.05, 0.9, 1); for (const s of [-1, 1]) { AddSphere(g, 0.09, PALETTE.white, 0.15 * s, 0.42, 0.12); AddSphere(g, 0.045, PALETTE.black, 0.15 * s, 0.43, 0.2); } },
  // メガネ（原点＝目の中心あたり）
  gl_round(g) { for (const s of [-1, 1]) AddTorus(g, 0.09, 0.012, PALETTE.ink, 0.13 * s, 0, 0.06); AddBox(g, 0.06, 0.012, 0.012, PALETTE.ink, 0, 0, 0.06); },
  gl_sun(g) { for (const s of [-1, 1]) AddBox(g, 0.18, 0.1, 0.02, PALETTE.black, 0.13 * s, 0, 0.07); AddBox(g, 0.5, 0.025, 0.02, PALETTE.black, 0, 0.04, 0.07); },
  gl_heart(g) { for (const s of [-1, 1]) { AddSphere(g, 0.06, 0xff2d75, 0.13 * s - 0.035, 0.02, 0.07, 1, 1, 0.3); AddSphere(g, 0.06, 0xff2d75, 0.13 * s + 0.035, 0.02, 0.07, 1, 1, 0.3); const c = AddCone(g, 0.085, 0.1, 0xff2d75, 0.13 * s, -0.05, 0.07, 4); c.rotation.z = Math.PI; } },
  gl_nose(g) { this.gl_round(g); AddSphere(g, 0.08, 0xffb0a0, 0, -0.08, 0.12); for (const s of [-1, 1]) { const m = AddBox(g, 0.14, 0.04, 0.03, PALETTE.black, 0.08 * s, -0.16, 0.1); m.rotation.z = 0.25 * s; } },
  gl_mono(g) { AddTorus(g, 0.1, 0.015, PALETTE.gold, 0.13, 0, 0.07); AddCyl(g, 0.005, 0.005, 0.3, PALETTE.gold, 0.22, -0.15, 0.05).rotation.z = 0.3; },
  gl_goggle(g) { AddTorus(g, 0.36, 0.03, 0x6b4a3a, 0, 0, -0.12).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { AddCyl(g, 0.1, 0.1, 0.08, 0x6b4a3a, 0.13 * s, 0, 0.05).rotation.x = Math.PI / 2; Place(new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), MatGlow(0x8fd3ff, 0.8)), g, 0.13 * s, 0, 0.095); } },
  gl_3d(g) { AddBox(g, 0.48, 0.13, 0.02, PALETTE.white, 0, 0, 0.065); AddBox(g, 0.16, 0.09, 0.02, 0xff3040, -0.13, 0, 0.075); AddBox(g, 0.16, 0.09, 0.02, 0x2e7dff, 0.13, 0, 0.075); },
  gl_star(g) { for (const s of [-1, 1]) { const st = AddOcta(g, 0.1, PALETTE.yellow, 0.13 * s, 0, 0.07); st.scale.set(1, 1, 0.25); st.rotation.z = Math.PI / 4; } },
  // 首（原点＝首元）
  neck_bell(g) { AddTorus(g, 0.22, 0.035, PALETTE.red, 0, 0, 0).rotation.x = Math.PI / 2 - 0.4; AddSphere(g, 0.06, PALETTE.gold, 0, -0.08, 0.2); },
  neck_bow(g) { for (const s of [-1, 1]) { const c = AddCone(g, 0.07, 0.14, PALETTE.red, 0.08 * s, -0.03, 0.2, 4); c.rotation.z = Math.PI / 2 * s; } AddSphere(g, 0.04, PALETTE.red, 0, -0.03, 0.21); },
  neck_scarf(g) { AddTorus(g, 0.22, 0.06, PALETTE.blue, 0, 0, 0).rotation.x = Math.PI / 2 - 0.4; const t = AddCone(g, 0.12, 0.24, PALETTE.blue, 0.06, -0.16, 0.18, 3); t.rotation.z = Math.PI; },
  neck_cape(g) { AddTorus(g, 0.2, 0.04, PALETTE.red, 0, 0, 0).rotation.x = Math.PI / 2 - 0.4; const c = AddBox(g, 0.55, 0.03, 0.8, PALETTE.red, 0, 0.05, -0.45); c.rotation.x = -0.25; g.userData.cape = c; },
  neck_bib(g) { AddSphere(g, 0.2, PALETTE.white, 0, -0.12, 0.17, 1, 1, 0.25); AddTorus(g, 0.2, 0.015, 0xff9ec0, 0, -0.12, 0.2); },
  neck_gold(g) { AddTorus(g, 0.23, 0.035, PALETTE.gold, 0, 0, 0).rotation.x = Math.PI / 2 - 0.4; AddCyl(g, 0.07, 0.07, 0.02, PALETTE.gold, 0, -0.15, 0.22).rotation.x = Math.PI / 2 - 0.3; },
  neck_ring(g) { const r = new THREE.Group(); g.add(r); r.position.set(0, -0.25, -0.3); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; AddSphere(r, 0.11, i % 2 ? PALETTE.white : PALETTE.red, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, 1.3, 1, 1.3); } },
  neck_collar(g) { const c = Place(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.2, 0.3, 20, 1, true), new THREE.MeshToonMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: THREE.DoubleSide })), g, 0, 0.05, 0.12); c.rotation.x = Math.PI / 2 - 0.2; },
  neck_lei(g) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; AddSphere(g, 0.07, [PALETTE.pink, PALETTE.yellow, 0xff8a3c, PALETTE.white][i % 4], Math.cos(a) * 0.24, Math.sin(a) * 0.1 - 0.05, Math.sin(a) * 0.2 + 0.05); } },
  // 背中（原点＝背中の上）
  back_angel(g) { for (const s of [-1, 1]) { const w = AddSphere(g, 0.25, PALETTE.white, 0.28 * s, 0.15, -0.05, 1.2, 0.5, 0.2); w.rotation.z = 0.5 * s; (g.userData.wings = g.userData.wings || []).push(w); } },
  back_bat(g) { for (const s of [-1, 1]) { const w = AddCone(g, 0.22, 0.45, 0x4a2a5a, 0.3 * s, 0.15, -0.05, 3); w.rotation.z = -1.2 * s; w.scale.z = 0.2; (g.userData.wings = g.userData.wings || []).push(w); } },
  back_randoseru(g) { AddBox(g, 0.4, 0.38, 0.2, PALETTE.red, 0, 0.18, -0.08); AddBox(g, 0.42, 0.18, 0.22, 0xc01828, 0, 0.32, -0.08); AddBox(g, 0.06, 0.06, 0.02, PALETTE.gold, 0, 0.2, 0.03); },
  back_jet(g) { for (const s of [-1, 1]) { AddCyl(g, 0.09, 0.09, 0.42, 0xb8c0c8, 0.12 * s, 0.15, -0.2); Place(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), MatGlow(0xff8a1f)), g, 0.12 * s, -0.17, -0.2).rotation.x = Math.PI; } AddBox(g, 0.3, 0.2, 0.1, 0x7a848e, 0, 0.18, -0.1); },
  back_shell(g) { AddSphere(g, 0.42, 0x3a8a4a, 0, -0.05, -0.15, 1, 0.55, 1.2); for (let i = 0; i < 5; i++) AddSphere(g, 0.1, 0x2a6a38, Math.cos(i * 1.25) * 0.2, 0.15, -0.15 + Math.sin(i * 1.25) * 0.25, 1, 0.3, 1); },
  back_turtle(g) { AddSphere(g, 0.13, 0x3a8a4a, 0, 0.12, -0.1, 1, 0.6, 1.2); AddSphere(g, 0.06, 0x8fd38f, 0, 0.12, 0.08); AddSphere(g, 0.015, PALETTE.black, 0.025, 0.14, 0.13); },
  back_flag(g) { AddCyl(g, 0.012, 0.012, 1.0, PALETTE.ink, 0.1, 0.5, -0.2); const f = AddBox(g, 0.4, 0.25, 0.01, PALETTE.yellow, 0.3, 0.85, -0.2); g.userData.flag = f; },
  // しっぽ（原点＝しっぽの先）
  tail_ribbon(g) { for (const s of [-1, 1]) { const c = AddCone(g, 0.06, 0.13, 0xff6fa8, 0.07 * s, 0, 0, 4); c.rotation.z = Math.PI / 2 * s; } AddSphere(g, 0.035, 0xff6fa8, 0, 0, 0); },
  tail_bell(g) { AddSphere(g, 0.065, PALETTE.gold, 0, -0.06, 0); },
  tail_fire(g) { for (let i = 0; i < 3; i++) { const c = Place(new THREE.Mesh(new THREE.ConeGeometry(0.06 - i * 0.012, 0.2, 8), MatGlow([0xff5a1f, 0xff9a1f, 0xffe066][i])), g, 0, 0.1 + i * 0.03, 0); (g.userData.flames = g.userData.flames || []).push(c); } },
  tail_star(g) { const s = AddOcta(g, 0.1, PALETTE.yellow, 0, 0.06, 0); s.scale.set(1, 1, 0.3); g.userData.spin = s; },
  tail_balloon(g) { AddCyl(g, 0.004, 0.004, 0.6, PALETTE.white, 0, 0.3, 0); AddSphere(g, 0.15, PALETTE.red, 0, 0.7, 0, 1, 1.15, 1); },
  tail_fish(g) { AddBox(g, 0.02, 0.02, 0.26, PALETTE.white, 0, 0, -0.08); for (let i = 0; i < 4; i++) AddBox(g, 0.12, 0.015, 0.015, PALETTE.white, 0, 0, -0.04 - i * 0.05); AddCone(g, 0.05, 0.07, PALETTE.white, 0, 0, -0.24, 3).rotation.x = -Math.PI / 2; },
};

// ===================== 猫モデル（見た目とアニメ） =====================
class CatModel {
  constructor(parent) {
    this.Root = NewGroup(parent);
    this._mFur = MatU(0xffa94d); this._mBelly = MatU(0xfff1de); this._mMark = MatU(0xe8772e); this._mPaw = MatU(0xfff1de);
    this._scaleGroup = NewGroup(this.Root); this.Body = NewGroup(this._scaleGroup);
    const b = this.Body;
    this._torso = NewGroup(b);
    AddSphere(this._torso, 0.34, this._mFur, 0, 0.42, 0, 0.95, 0.8, 1.45);
    this._belly = AddSphere(this._torso, 0.3, this._mBelly, 0, 0.34, 0.05, 0.8, 0.6, 1.3);
    this.Head = NewGroup(b, 0, 0.78, 0.46);
    AddSphere(this.Head, 0.32, this._mFur, 0, 0, 0, 1.15, 1, 1);
    this._muzzle = AddSphere(this.Head, 0.16, this._mBelly, 0, -0.1, 0.22, 1.3, 0.8, 0.8);
    for (const s of [-1, 1]) { const ear = AddCone(this.Head, 0.12, 0.24, this._mFur, 0.2 * s, 0.3, 0, 4); ear.rotation.z = -0.3 * s; for (const dy of [-0.02, 0.03]) AddBox(this.Head, 0.22, 0.012, 0.012, PALETTE.ink, 0.24 * s, -0.1 + dy, 0.2); }
    AddSphere(this.Head, 0.035, 0xff4f8b, 0, -0.04, 0.33);
    this._eyes = NewGroup(this.Head, 0, 0.06, 0.26);
    this._legs = [];
    for (const [x, z] of [[-0.17, 0.3], [0.17, 0.3], [-0.17, -0.3], [0.17, -0.3]]) {
      const pivot = NewGroup(b, x, 0.3, z); AddCyl(pivot, 0.07, 0.07, 0.3, this._mFur, 0, -0.15, 0); AddSphere(pivot, 0.08, this._mPaw, 0, -0.3, 0.02);
      pivot.userData.baseZ = z; this._legs.push(pivot);
    }
    this._tail = []; for (let i = 0; i < 6; i++) this._tail.push(AddSphere(b, 0.085 - i * 0.006, i === 5 ? this._mMark : this._mFur, 0, 0, 0));
    this._pattern = NewGroup(b); this._patternHead = NewGroup(this.Head);
    // アクセサリーの取り付け位置
    this._anchors = { hat: NewGroup(this.Head), glasses: NewGroup(this.Head, 0, 0.06, 0.28), neck: NewGroup(b, 0, 0.62, 0.32), back: NewGroup(b, 0, 0.7, -0.05), tail: NewGroup(b) };
    this._tailBaseZ = -0.48; this._time = Math.random() * 10; this._sleep = false; this._rainbow = false; this._pupils = [];
    this.ApplyLook(DEFAULT_EQUIP);
  }
  SetSleep(v) { this._sleep = v; }
  // 装備（equip: slot→id）を見た目に反映
  ApplyLook(equip) {
    const get = slot => ITEM_BY_ID[equip[slot]] || ITEM_BY_ID[DEFAULT_EQUIP[slot]];
    const fur = get('fur'), pat = get('pattern'), body = get('body');
    this._mFur.color.setHex(fur.fur); this._mBelly.color.setHex(fur.belly); this._mMark.color.setHex(fur.mark); this._mPaw.color.setHex(fur.belly);
    this._mFur.emissive = new THREE.Color(fur.glow || 0x000000); this._rainbow = !!fur.rainbow;
    // 体型
    const t = body.torso || [1, 1, 1], len = body.length || 1;
    this._torso.scale.set(t[0], t[1], t[2] * len);
    this._scaleGroup.scale.setScalar(body.root || 1);
    this.Head.scale.setScalar(body.head || 1);
    this.Head.position.z = 0.46 * len * (t[2] > 1 ? 1 + (t[2] - 1) * 0.5 : 1);
    this._legs.forEach(l => { l.position.z = l.userData.baseZ * len * t[2]; });
    this._anchors.neck.position.z = 0.32 * len; this._tailBaseZ = -0.48 * len * t[2];
    // 柄
    this._BuildPattern(pat.id, fur);
    // 目
    this._BuildEyes(get('eyes').id);
    // アクセサリー
    for (const slot of ['hat', 'glasses', 'neck', 'back', 'tail']) {
      const a = this._anchors[slot]; while (a.children.length) a.remove(a.children[0]); a.userData = {};
      const id = get(slot).id, fn = ACCESSORY_BUILDERS[id];
      if (fn) { const g = NewGroup(a); fn.call(ACCESSORY_BUILDERS, g); a.userData = g.userData; }
    }
    this.AuraId = get('aura').id;
  }
  _BuildPattern(id, fur) {
    const p = this._pattern, ph = this._patternHead; for (const gr of [p, ph]) while (gr.children.length) gr.remove(gr.children[0]);
    this._mPaw.color.setHex(fur.belly);
    const m = this._mMark;
    switch (id) {
      case 'pat_stripe': for (let i = 0; i < 3; i++) AddBox(p, 0.5, 0.06, 0.08, m, 0, 0.7, -0.25 + i * 0.18); for (const s of [-1, 1]) AddBox(ph, 0.03, 0.12, 0.06, m, 0.07 * s, 0.27, 0.12); AddBox(ph, 0.03, 0.12, 0.06, m, 0, 0.29, 0.1); break;
      case 'pat_spots': [[0.25, 0.5, 0.1], [-0.26, 0.45, -0.2], [0.1, 0.68, -0.25], [-0.15, 0.66, 0.2], [0.27, 0.42, -0.3]].forEach(([x, y, z]) => AddSphere(p, 0.11, m, x, y, z, 0.5, 1, 1)); break;
      case 'pat_hachi': AddSphere(ph, 0.33, MatU(0x2e2a30), 0, 0.06, -0.01, 1.17, 0.6, 1.02); AddSphere(p, 0.3, MatU(0x2e2a30), 0, 0.6, -0.1, 0.98, 0.45, 1.3); this._mPaw.color.setHex(0xffffff); break;
      case 'pat_socks': this._mPaw.color.setHex(0xffffff); break;
      case 'pat_calico': [[0.22, 0.55, 0.15, 0xff9a3c], [-0.2, 0.62, -0.2, 0x2e2a30], [0.05, 0.7, -0.35, 0xff9a3c], ].forEach(([x, y, z, c]) => AddSphere(p, 0.15, MatU(c), x, y, z, 0.8, 0.7, 1)); AddSphere(ph, 0.15, MatU(0x2e2a30), -0.15, 0.15, 0.05, 1, 0.8, 1); break;
      case 'pat_cow': [[0.2, 0.55, 0.05], [-0.18, 0.6, -0.25], [0.05, 0.7, 0.25]].forEach(([x, y, z]) => AddSphere(p, 0.18, MatU(0x1e1c20), x, y, z, 0.7, 0.6, 1)); break;
      case 'pat_heart': for (const s of [-1, 1]) { const hp = NewGroup(p, 0.31 * s, 0.45, 0); AddSphere(hp, 0.06, 0xff4f8b, 0, 0.03, -0.04, 0.3, 1, 1); AddSphere(hp, 0.06, 0xff4f8b, 0, 0.03, 0.04, 0.3, 1, 1); AddCone(hp, 0.08, 0.1, 0xff4f8b, 0, -0.05, 0, 4).rotation.x = Math.PI; } break;
      case 'pat_star': for (let i = 0; i < 4; i++) { const s = AddOcta(p, 0.07, PALETTE.yellow, Math.sin(i * 2) * 0.12, 0.72, -0.3 + i * 0.18); s.scale.set(1, 0.3, 1); } break;
      default: break;
    }
  }
  _BuildEyes(id) {
    const e = this._eyes; while (e.children.length) e.remove(e.children[0]); this._pupils = []; this._spinPupils = [];
    for (const s of [-1, 1]) {
      const x = 0.13 * s;
      switch (id) {
        case 'eye_thin': { const l = AddBox(e, 0.12, 0.025, 0.02, PALETTE.ink, x, 0, 0.08); l.rotation.z = 0.25 * s; break; }
        case 'eye_heart': AddSphere(e, 0.11, PALETTE.white, x, 0, 0); { const hp = NewGroup(e, x, 0, 0.1); AddSphere(hp, 0.035, 0xff2d75, -0.025, 0.015, 0); AddSphere(hp, 0.035, 0xff2d75, 0.025, 0.015, 0); AddCone(hp, 0.05, 0.06, 0xff2d75, 0, -0.03, 0, 4).rotation.z = Math.PI; this._pupils.push(Object.assign(hp, { userData: { side: s, base: [x, 0] } })); } break;
        case 'eye_guru': AddSphere(e, 0.11, PALETTE.white, x, 0, 0); { const t = AddTorus(e, 0.05, 0.012, PALETTE.ink, x, 0, 0.1); AddTorus(e, 0.025, 0.01, PALETTE.ink, x, 0, 0.1); this._spinPupils.push(t); } break;
        case 'eye_jito': AddSphere(e, 0.11, PALETTE.white, x, 0, 0); this._pupils.push(Object.assign(AddSphere(e, 0.05, PALETTE.ink, x, -0.02, 0.1), { userData: { side: s, base: [x, -0.02] } })); AddSphere(e, 0.115, this._mFur, x, 0.04, 0.005, 1, 0.55, 1); break;
        case 'eye_glow': Place(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), MatGlow(0xfff27a)), e, x, 0, 0); AddBox(e, 0.025, 0.14, 0.02, PALETTE.black, x, 0, 0.105); break;
        case 'eye_kira': AddSphere(e, 0.11, PALETTE.white, x, 0, 0); this._pupils.push(Object.assign(AddSphere(e, 0.07, 0x2e6bd6, x, 0, 0.07), { userData: { side: s, base: [x, 0] } })); AddSphere(e, 0.025, PALETTE.white, x + 0.03, 0.03, 0.13); AddSphere(e, 0.012, PALETTE.white, x - 0.02, -0.03, 0.13); break;
        default: AddSphere(e, 0.11, PALETTE.white, x, 0, 0); this._pupils.push(Object.assign(AddSphere(e, 0.05, PALETTE.ink, x, 0, 0.1), { userData: { side: s, base: [x, 0] } }));
      }
    }
  }
  // s: { moving, holding, cute, swipe, airborne, squash }
  Animate(dt, s = {}) {
    this._time += dt; const t = this._time;
    if (this._rainbow) this._mFur.color.setHSL((t * 0.15) % 1, 0.8, 0.65);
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
    this._pupils.forEach(p => { p.position.x = p.userData.base[0] + Math.sin(t * 3 + p.userData.side) * 0.025; p.position.y = p.userData.base[1] + Math.cos(t * 2.3) * 0.02; });
    this._spinPupils.forEach(p => { p.rotation.z = t * 8; });
    // しっぽ
    const tb = this._tailBaseZ;
    this._tail.forEach((seg, i) => { const k = i / 5, wag = Math.sin(t * (s.moving ? 10 : 4) - i * 0.6) * 0.18 * (i + 1) * 0.5; seg.position.set(wag, 0.55 + k * 0.55, tb - k * 0.25 - Math.sin(k * 2) * 0.05); });
    this._anchors.tail.position.copy(this._tail[5].position);
    // アクセサリーの動き
    const ud = this._anchors;
    (ud.back.userData.wings || []).forEach((w, i) => { w.rotation.y = Math.sin(t * 10) * 0.4 * (i ? 1 : -1); });
    (ud.tail.userData.flames || []).forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 20 + i) * 0.3; });
    if (ud.tail.userData.spin) ud.tail.userData.spin.rotation.y = t * 4;
    if (ud.neck.userData.cape) ud.neck.userData.cape.rotation.x = -0.25 - (s.moving ? 0.5 : 0) + Math.sin(t * 6) * 0.08;
    if (ud.back.userData.flag) ud.back.userData.flag.rotation.y = Math.sin(t * 5) * 0.3;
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
