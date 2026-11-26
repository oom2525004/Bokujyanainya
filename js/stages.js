'use strict';
// =====================================================================
// stages.js : 5ステージのデータ（家具・いたずら・見張り役）
//   いたずら: on=家具id（dx,dzは家具中心からのずれ）／x,z=床の位置
//   type: push=押し落とし hold=長押し mash=連打 carry=くわえて運ぶ paint=足あと hide=隠れ箱
//   fx: swap=見た目切替 tilt=傾く scatter=散らかる
// =====================================================================
const SKIN = 0xffd2b0;
const STAGES = [
  // ------------------------------------------------------------------ 1
  {
    id: 'home', name: '飼い主の部屋', sub: 'すべてはここから始まった', time: 120, clearScore: 1200,
    hx: 7.7, hz: 5.7, floor: { kind: 'plank', c1: '#d9a066', c2: '#cf955b' }, wall: 0x9fd8cb, wallSide: 0x8ccbbd, sky: 0x2a1820,
    start: [0.5, 3],
    furniture: [
      { kind: 'window', x: -1.5, w: 3.0, h: 1.4 }, { kind: 'frame', wall: 'left', z: 1.5, w: 1.4, h: 1.0 },
      { kind: 'rug', x: 0.5, z: 2, w: 4.8, color: 0xff7fa8 },
      { id: 'table', kind: 'table', x: -3.5, z: -1.5, w: 2.4, d: 1.4, h: 0.8 },
      { id: 'counter', kind: 'counter', x: 3.5, z: -5.0, w: 5, d: 1.2, h: 1.0 },
      { id: 'sofa', kind: 'sofa', x: -7.0, z: 1.6, w: 1.2, d: 3.2, h: 0.5, back: '-x', color: 0x7a5cd6, arm: 0x6247c0 },
      { id: 'desk', kind: 'table', x: 5.6, z: 2.2, w: 2.0, d: 1.0, h: 0.8, color: PALETTE.wood, leg: PALETTE.ink },
      { kind: 'shelf', x: -5.6, z: -5.5, w: 2.0, d: 0.7, h: 1.9 },
      { id: 'stool', kind: 'stool', x: 0.6, z: -4.6, w: 0.7, h: 0.6 },
      { kind: 'collider', x: 7.6, z: -1.8, w: 0.5, d: 0.5, h: 0.9 },
      { kind: 'plantbig', x: 7.2, z: -5.2 },
    ],
    items: [
      { id: 'vase', name: '花瓶', type: 'push', on: 'table', dx: 1.0, dz: 0.55, points: 160, make: ['vase'], color: PALETTE.blue, shout: 'ガッシャーン！', tip: 'テーブルの端の花瓶。王道中の王道。' },
      { id: 'cup', name: 'コップ', type: 'push', on: 'table', dx: -0.9, dz: -0.55, points: 100, make: ['cup'], shout: 'パリーン！', tip: '端にあるコップは落とすためにある。' },
      { id: 'plates', name: 'お皿', type: 'push', on: 'counter', dx: -1.9, dz: 0.4, points: 130, make: ['plates'], shout: 'ガシャガシャーン！', tip: '重ねたお皿は一気に落とすと気持ちいい。' },
      { id: 'mug', name: 'マグカップ', type: 'push', on: 'counter', dx: 1.7, dz: 0.4, points: 110, make: ['cup', PALETTE.pink], color: PALETTE.pink, shout: 'ゴトッ…パリン！', tip: '飼い主のお気に入り。' },
      { id: 'bowl', name: '金魚鉢', type: 'push', on: 'counter', dx: 0.1, dz: 0.4, points: 220, make: ['fishbowl'], color: 0x8fe3ff, shout: 'バッシャーン！', tip: '金魚は無事です。たぶん。' },
      { id: 'plant', name: '観葉植物', type: 'push', on: 'stool', dx: 0, dz: 0.2, points: 180, make: ['plant'], color: 0xd2693a, shout: 'ドンガラガッシャン！', tip: 'スツールの上の鉢植え。土が散らばる。' },
      { id: 'coffee', name: 'コーヒー', type: 'push', on: 'desk', dx: 0.8, dz: 0.35, points: 120, make: ['cup', 0x5a3a2a], color: 0x5a3a2a, shout: 'バシャッ！', tip: '仕事中のコーヒーを狙え。' },
      { id: 'remote', name: 'リモコン', type: 'push', on: 'sofa', dx: 0.3, dz: -0.9, fall: [1, 0], points: 120, make: ['remote'], color: 0x333344, shout: 'カコーン！電池が飛んだ！', tip: 'ソファの上のリモコン。電池が行方不明に。' },
      { id: 'photo', name: '写真立て', type: 'push', on: 'desk', dx: -0.8, dz: 0.4, points: 150, make: ['photo'], color: PALETTE.woodLight, shout: 'パタン…バリッ！', tip: '思い出もろとも。' },
      { id: 'clock', name: '目覚まし時計', type: 'push', on: 'counter', dx: -0.9, dz: 0.4, points: 140, make: ['clock'], color: PALETTE.pink, shout: 'ジリリリリリ！！', tip: '落ちた拍子に鳴り出す。' },
      { id: 'scratch', name: 'ソファで爪とぎ', type: 'hold', x: -6.0, z: 2.6, hold: 2.4, points: 250, make: ['marks', -0.42, 0.3, 0, 'x'], fx: { swap: true }, shout: 'バリバリバリ！', tip: 'ソファの正面で長押し。' },
      { id: 'tp', name: 'トイレットペーパー', type: 'hold', x: 7.0, z: -1.8, hold: 2.0, points: 230, make: ['tp'], fx: { swap: true }, shout: 'カラカラカラ〜！', tip: '右の壁際。床一面を真っ白に。' },
      { id: 'keyboard', name: 'キーボードに座る', type: 'hold', on: 'desk', dx: -0.2, dz: 0.05, hold: 3.0, points: 320, make: ['pc'], fx: { swap: true }, shout: 'jjjjjjjjjj', tip: '机に乗って長押し。保存してないデータが消える。' },
      { id: 'tissue', name: 'ティッシュ全部出す', type: 'hold', on: 'table', dx: 0.3, dz: 0.25, hold: 2.2, points: 240, make: ['tissue'], fx: { scatter: { c: 0xffffff, n: 16, r: 1.6 } }, shout: 'シュシュシュシュッ！', tip: '一枚出すと止まらない。' },
      { id: 'curtain', name: 'カーテンでターザン', type: 'hold', x: -3.3, z: -5.1, hold: 2.6, points: 280, make: ['curtain', 0xff9ec0, -0.85], fx: { tilt: 0.45, scatter: { c: 0xff9ec0, n: 6, r: 0.8, shape: 'strip' } }, shout: 'アーアアーッ！', tip: '窓の左のカーテンにぶら下がる。' },
      { id: 'fish', name: '焼き魚つまみ食い', type: 'hold', on: 'counter', dx: 0.9, dz: 0.35, hold: 2.8, points: 350, make: ['fish'], fx: { swap: true }, shout: 'ムシャムシャ…ごちそうさまニャ', tip: 'カウンターに乗る必要あり。骨だけ残る。' },
      { id: 'hairball', name: 'ラグに毛玉を吐く', type: 'hold', x: 1.1, z: 2.3, hold: 2.0, points: 200, make: ['hairball'], fx: { swap: true }, shout: 'ゲッ…ゲッ…ゲボォ！', tip: 'ピンクのラグの上で。' },
      { id: 'trash', name: 'ゴミ箱を倒す', type: 'mash', x: 2.6, z: -1.4, taps: 10, points: 250, make: ['trash'], fx: { tilt: 1, scatter: { c: 0xf4f0e8, n: 10, r: 1.2 } }, tapText: 'ボコッ', shout: 'ドンガラガッシャーン！', tip: 'Eを連打して猫パンチ。' },
      { id: 'sockR', group: 'socks', name: '靴下（赤）', type: 'carry', x: 2.8, z: 3.9, points: 200, make: ['sock', PALETTE.pink], shout: '靴下コレクション！', tip: 'くわえて段ボール箱へ。' },
      { id: 'sockB', group: 'socks', name: '靴下（青）', type: 'carry', x: -5.0, z: -3.4, points: 200, make: ['sock', PALETTE.blue], shout: '靴下コレクション！', tip: 'くわえて段ボール箱へ。' },
      { id: 'box', name: '段ボール箱', type: 'hide', x: 6.6, z: 4.6, make: ['hidebox'] },
    ],
    groups: { socks: '靴下を箱に隠す' },
    waypoints: [[0.5, 1.5], [3, -2.5], [-0.5, -3], [-3.5, 1.4], [-5, -3.8], [3.5, 4.2], [-3, 4.4], [6.2, -2.6]],
    watchers: [
      { name: '飼い主', start: [-3, 4.4], skin: SKIN, hair: 0x5a3a2a, top: PALETTE.pink, bottom: PALETTE.blue, walk: 2.1, run: 4.0, view: 7.5, half: 0.65, prop: 'phone', phoneChance: 0.22, idleLines: ['スマホ見よ〜', '猫動画かわいい…', 'ポチっとな'] },
    ],
  },
  // ------------------------------------------------------------------ 2
  {
    id: 'cafe', name: '猫カフェ にゃんダフル', sub: '先輩猫たちが寝ている間に', time: 130, clearScore: 1500,
    hx: 7.0, hz: 5.5, floor: { kind: 'checker', c1: '#f7e3c8', c2: '#eccba6' }, wall: 0xfff0c9, wallSide: 0xffe2a6, sky: 0x2a1c18,
    light: { hemi: 0.55, sun: 0.5 }, // 明るい内装なのでライトを控えめに
    start: [0, 3.8],
    furniture: [
      { kind: 'window', x: -4.5, w: 2.5, h: 1.3, y: 2.3 }, { kind: 'frame', wall: 'left', z: -0.5, w: 1.2, h: 0.9, color: 0xff9ec0 },
      { kind: 'rug', shape: 'rect', x: -1.9, z: 1.0, w: 3.2, d: 2.4, color: 0xff9ec0, border: 0xffffff },
      { id: 'counter', kind: 'counter', x: 3.5, z: -4.6, w: 5, d: 1.2, h: 1.0, color: 0xfff6e6, top: 0xd9a066 },
      { id: 't1', kind: 'roundtable', x: -3.5, z: -1.2, w: 1.4, d: 1.4, h: 0.75 },
      { id: 't2', kind: 'roundtable', x: 0.3, z: 0.8, w: 1.4, d: 1.4, h: 0.75 },
      { id: 't3', kind: 'roundtable', x: -3.6, z: 2.6, w: 1.4, d: 1.4, h: 0.75 },
      { id: 'tower', kind: 'tower', x: 5.8, z: 3.2, steps: [[0, 0, 0.6], [0, -0.85, 1.15], [0, -1.7, 1.7]] },
      { id: 'sofa', kind: 'sofa', x: -6.3, z: -3.2, w: 1.1, d: 2.4, h: 0.5, back: '-x', color: 0xff8fb1, arm: 0xe86f95, pillow: 0xffffff },
      { kind: 'cushion', x: 1.6, z: 3.8, color: 0x8fd3ff }, { kind: 'cushion', x: -1.6, z: 4.3, color: 0xffd23f },
      { kind: 'decorcat', x: -6.2, y: 0.5, z: -3.8, rot: 1.2, look: { fur: 'fur_gray', pattern: 'pat_none' } },
      { kind: 'decorcat', x: 2.2, z: -2.6, rot: -0.6, look: { fur: 'fur_black', pattern: 'pat_socks' } },
      { kind: 'decorcat', x: 1.6, y: 0.1, z: 3.8, rot: 2.5, look: { fur: 'fur_white', pattern: 'pat_calico' } },
      { kind: 'plantbig', x: -6.4, z: 4.6 },
    ],
    items: [
      { id: 'latte', name: 'ラテアート', type: 'push', on: 't1', dx: 0.45, dz: 0.1, fall: [1, 0], points: 130, make: ['latte'], shout: 'バシャー！ハートが崩れた！', tip: '一番左のテーブル。' },
      { id: 'parfait', name: 'パフェ', type: 'push', on: 't2', dx: 0.1, dz: 0.45, fall: [0, 1], points: 160, make: ['parfait'], color: 0xff8fb1, shout: 'ベシャッ！', tip: '真ん中のテーブル。' },
      { id: 'cake', name: 'ショートケーキ', type: 'push', on: 'counter', dx: -1.6, dz: 0.4, points: 180, make: ['cake'], color: 0xfff3e0, shout: 'グシャッ！いちごが！', tip: 'カウンターに乗って落とす。' },
      { id: 'maneki', name: '招き猫', type: 'push', on: 'counter', dx: 1.9, dz: 0.35, points: 220, make: ['maneki'], shout: 'ゴトン！金運が！', tip: '同族でも容赦しない。' },
      { id: 'menu', name: 'メニュースタンド', type: 'push', on: 't3', dx: -0.45, dz: 0, fall: [-1, 0], points: 110, make: ['menustand'], color: PALETTE.woodDark, shout: 'パタン！', tip: '左下のテーブル。' },
      { id: 'sugar', name: 'シュガーポット', type: 'push', on: 't1', dx: -0.4, dz: -0.35, fall: [0, -1], points: 100, make: ['cup', 0xfff6e6], shout: 'ザラザラー！', tip: '砂糖が床に広がる。' },
      { id: 'towertop', name: 'タワーの頂上でふんぞり返る', type: 'hold', x: 5.8, y: 1.7, z: 1.5, hold: 2.5, points: 300, make: ['flag'], fx: { swap: true }, shout: 'ここはオレの城ニャ！', tip: 'キャットタワーを3段登る。' },
      { id: 'cafescratch', name: 'ソファで爪とぎ', type: 'hold', x: -5.4, z: -2.6, hold: 2.4, points: 240, make: ['marks', -0.38, 0.3, 0, 'x'], fx: { swap: true }, shout: 'バリバリバリ！', tip: 'ピンクのソファの正面で。' },
      { id: 'noren', name: 'のれんにぶら下がる', type: 'hold', x: -1.2, z: -4.8, hold: 2.4, points: 260, make: ['noren', 0x2d4f8a, -0.9], fx: { tilt: 0.6 }, shout: 'ぶらーん', tip: '奥の壁ののれん。' },
      { id: 'cream', name: 'ホイップをなめる', type: 'hold', on: 'counter', dx: 0.4, dz: 0.4, hold: 2.4, points: 280, make: ['cream'], fx: { swap: true }, shout: 'ペロペロペロ…', tip: 'カウンターのボウル。きれいになめ尽くす。' },
      { id: 'register', name: 'レジ連打', type: 'mash', on: 'counter', dx: -0.6, dz: 0.05, taps: 12, points: 270, make: ['register'], fx: { scatter: { c: PALETTE.gold, n: 12, r: 1.2, shape: 'coin' } }, tapText: 'チーン', shout: 'ジャラジャラジャラ！', tip: 'カウンター上のレジをEで連打。' },
      { id: 'glove', name: 'お客さんの手袋を隠す', type: 'carry', x: 1.8, z: 3.5, points: 220, make: ['glove', 0xff6fa8], shout: 'いただきニャ！', tip: 'くわえて猫ハウスへ。' },
      { id: 'cocoa', name: 'ココアで足あと', type: 'paint', x: 1.0, z: -3.4, points: 50, paint: 0x6b3e22, make: ['tray', 0x6b3e22], shout: 'ペタペタ', tip: 'ココアを踏んで歩き回る。' },
      { id: 'house', name: '猫ハウス', type: 'hide', x: -5.6, z: 4.4, make: ['hidebox', 0xff9ec0, PALETTE.white] },
    ],
    waypoints: [[-1.5, -2.8], [2, -3.0], [-1.6, 0.8], [2.2, 2.6], [-1.4, 4.3], [4.2, -1.8], [-5.0, 0.6], [1.8, -0.6], [3.6, 4.4]],
    watchers: [
      { name: '店員さん', start: [3, 0], skin: SKIN, hair: 0x8a5a2a, hairStyle: 'bun', top: PALETTE.white, apron: 0x3fae5a, bottom: 0x3b3b4a, walk: 2.0, run: 3.8, view: 7.0, half: 0.6, prop: 'tray', phoneChance: 0.25, idleLines: ['いらっしゃいませ〜', 'ラテアート練習しよ', 'お客さん来ないなぁ'] },
      { name: '店長', start: [-3, 3.8], skin: SKIN, hair: 0x2a1a10, top: 0x2a2a3a, apron: 0x1e1e26, bottom: 0x2a2a3a, glasses: true, mustache: true, walk: 1.8, run: 3.6, view: 8.0, half: 0.55, prop: 'paper', phoneChance: 0.3, idleLines: ['売上どうかな…', '新メニュー考えよ'] },
    ],
  },
  // ------------------------------------------------------------------ 3
  {
    id: 'washitsu', name: 'おばあちゃんちの和室', sub: 'こたつとみかんと仏壇と', time: 130, clearScore: 1800,
    hx: 6.5, hz: 5.0, floor: { kind: 'tatami', c1: '#cfcb8e', c2: '#3b4a2a' }, wall: 0xe8d9b5, wallSide: 0xdccaa0, sky: 0x1e1a14,
    start: [0, 3.5],
    furniture: [
      { id: 'kotatsu', kind: 'kotatsu', x: 0, z: -0.5, w: 1.6, d: 1.6, h: 0.45, color: 0xe2553e },
      { id: 'tansu', kind: 'block', x: -5.0, z: -4.3, w: 1.8, d: 0.9, h: 1.05, color: 0x8a5a32, drawers: 3 },
      { id: 'toko', kind: 'block', x: 3.8, z: -4.4, w: 2.6, d: 1.0, h: 0.3, color: 0x6b3e22 },
      { kind: 'butsudan', x: -2.0, z: -4.55, w: 1.2, d: 0.8, h: 1.6 },
      { kind: 'cushion', x: 0, z: 1.2, color: 0x7a3e8a }, { kind: 'cushion', x: -1.8, z: -0.5, color: 0x7a3e8a }, { kind: 'cushion', x: 1.8, z: -0.5, color: 0x7a3e8a }, { kind: 'cushion', x: 0, z: -2.3, color: 0x7a3e8a },
      { kind: 'frame', wall: 'left', z: 1.0, w: 1.6, h: 0.7, color: 0xf4f0e8, border: PALETTE.woodDark },
    ],
    items: [
      { id: 'yunomi', name: '湯呑み', type: 'push', on: 'kotatsu', dx: 0.5, dz: 0.55, fall: [0, 1], points: 120, make: ['yunomi'], color: 0x5f8a4e, shout: 'ガチャン！', tip: 'こたつの上。熱いお茶に注意。' },
      { id: 'mikan', name: 'みかん', type: 'push', on: 'kotatsu', dx: -0.5, dz: 0.55, fall: [0, 1], points: 100, make: ['mikan'], color: 0xff9a1f, shout: 'コロコロコロ〜', tip: 'こたつの上のみかん。転がすと楽しい。' },
      { id: 'kyusu', name: '急須', type: 'push', on: 'kotatsu', dx: 0.55, dz: -0.5, fall: [1, 0], points: 150, make: ['kyusu'], color: 0x6b4a3a, shout: 'ガシャン！', tip: 'お茶が畳にしみる。' },
      { id: 'daruma', name: 'だるま', type: 'push', on: 'tansu', dx: 0.5, dz: 0.25, fall: [0, 1], points: 180, make: ['daruma'], color: PALETTE.red, shout: 'ゴロン！七転び八起き！', tip: 'タンスの上。ジャンプ必須。' },
      { id: 'kokeshi', name: 'こけし', type: 'push', on: 'tansu', dx: -0.4, dz: 0.25, fall: [0, 1], points: 160, make: ['kokeshi'], color: 0xe8c48a, shout: 'カコン！', tip: 'タンスの上。目が合うとこわい。' },
      { id: 'ikebana', name: '生け花', type: 'push', on: 'toko', dx: -0.8, dz: 0.3, fall: [0, 1], points: 200, make: ['ikebana'], color: 0x2d4f8a, shout: 'バシャン！芸術が！', tip: '床の間の生け花。' },
      { id: 'shoji', name: 'しょうじを破る', type: 'hold', x: 0.6, z: -4.4, hold: 2.4, points: 280, make: ['shoji', -0.75], fx: { swap: true }, shout: 'ズボズボズボッ！', tip: '奥の壁のしょうじ。穴だらけにする。' },
      { id: 'fusuma', name: 'ふすまで爪とぎ', type: 'hold', x: 5.8, z: 1.0, hold: 2.4, points: 260, make: ['fusuma', 0.8], fx: { swap: true }, shout: 'バリバリバリ！', tip: '右の壁のふすま。' },
      { id: 'kakejiku', name: 'かけじくにぶら下がる', type: 'hold', x: 3.8, y: 0.3, z: -4.4, hold: 2.6, points: 300, make: ['kakejiku', -0.75], fx: { tilt: 0.5 }, shout: 'ビリッ…ぶらーん', tip: '床の間に乗って長押し。' },
      { id: 'bonsai', name: 'ぼんさいをかじる', type: 'hold', on: 'toko', dx: 0.8, dz: 0.25, hold: 2.2, points: 260, make: ['bonsai'], fx: { swap: true }, shout: 'シャクシャク…', tip: '30年ものの盆栽がスカスカに。' },
      { id: 'yarn', name: 'けいとだまをほどく', type: 'hold', x: -3.5, z: 1.6, hold: 2.0, points: 220, make: ['yarn'], fx: { scatter: { c: 0xe0303a, n: 20, r: 1.8, shape: 'strip' } }, shout: 'コロコロ〜からまった！', tip: '編みかけのマフラー用。' },
      { id: 'orin', name: 'おりん連打', type: 'mash', x: -2.0, z: -3.7, taps: 12, points: 260, make: ['orin'], fx: {}, tapText: 'チーン', shout: 'チーンチーンチーン！！', tip: '仏壇の前。Eを連打。ご先祖さまもびっくり。' },
      { id: 'suzuri', name: '墨で足あと', type: 'paint', x: 2.6, z: 2.6, points: 50, paint: 0x1a1a1a, make: ['tray', 0x1a1a1a], shout: 'ペタペタ', tip: 'すずりを踏んで畳に足あと。' },
      { id: 'roganeyo', name: 'おばあちゃんの老眼鏡を隠す', type: 'carry', x: -4.5, z: 3.6, points: 260, make: ['oldglasses'], shout: 'メガネ、メガネ…', tip: 'くわえてみかん箱へ。' },
      { id: 'mikanbox', name: 'みかん箱', type: 'hide', x: 5.4, z: 3.8, make: ['hidebox', 0xffa030, PALETTE.white] },
    ],
    waypoints: [[-3.5, -2.5], [3, -2.5], [-3, 3.5], [3, 3.5], [0, 3], [-4.5, 0.8], [4.5, 0.8], [2, -3.4], [-1, -3.0]],
    watchers: [
      { name: 'おばあちゃん', start: [-3, 3.5], skin: SKIN, hair: 0xd8d8d8, hairStyle: 'bun', top: 0x8a6aa8, skirt: 0x5a4a6a, bottom: 0x5a4a6a, scale: 0.9, walk: 1.3, run: 2.6, view: 6.5, half: 0.7, prop: 'tea', phoneChance: 0.4, idleLines: ['お茶がおいしいねぇ', 'どっこいしょ', 'ばあちゃん眠くなってきた'], noticeLines: ['あらまあ！'] },
      { name: '孫', start: [3, 3.5], skin: SKIN, hair: 0x2a1a10, hairStyle: 'cap', top: PALETTE.yellow, bottom: PALETTE.blue, scale: 0.7, walk: 2.8, run: 4.6, view: 6.0, half: 0.75, prop: 'game', phoneChance: 0.35, idleLines: ['ゲームしよっと', 'あと5分だけ', 'ねこ〜どこ〜'], noticeLines: ['なになに！？'] },
    ],
  },
  // ------------------------------------------------------------------ 4
  {
    id: 'office', name: '株式会社ブラック', sub: '社員がうっかり連れてきた', time: 140, clearScore: 2200,
    hx: 8.5, hz: 6.0, floor: { kind: 'carpet', c1: '#8e9aa8', c2: '#848f9c' }, wall: 0xe9eef2, wallSide: 0xd5dde4, sky: 0x161a22,
    start: [0, 4.5],
    furniture: [
      { kind: 'window', x: 5.5, w: 3.0, h: 1.4, color: 0x9fd8ff },
      { id: 'd1', kind: 'table', x: -4.5, z: -1.5, w: 2.2, d: 1.0, h: 0.75, color: 0xe8ecef, leg: 0x8a949e },
      { id: 'd2', kind: 'table', x: -1.5, z: -1.5, w: 2.2, d: 1.0, h: 0.75, color: 0xe8ecef, leg: 0x8a949e },
      { id: 'd3', kind: 'table', x: -4.5, z: 1.5, w: 2.2, d: 1.0, h: 0.75, color: 0xe8ecef, leg: 0x8a949e },
      { id: 'd4', kind: 'table', x: -1.5, z: 1.5, w: 2.2, d: 1.0, h: 0.75, color: 0xe8ecef, leg: 0x8a949e },
      { id: 'bdesk', kind: 'table', x: 4.5, z: -3.6, w: 2.6, d: 1.2, h: 0.8, color: PALETTE.woodDark, leg: PALETTE.ink },
      { id: 'cab', kind: 'block', x: 7.9, z: 0.8, w: 0.8, d: 2.2, h: 1.0, color: 0xb8c0c8, drawers: 3 },
      { id: 'printer', kind: 'block', x: 2.0, z: -5.3, w: 1.3, d: 0.9, h: 0.9, color: 0xdde2e6, top: 0x9aa3ad },
      { id: 'mtg', kind: 'table', x: 4.0, z: 3.0, w: 3.0, d: 1.4, h: 0.75, color: PALETTE.white, leg: PALETTE.ink },
      { kind: 'watercooler', x: 7.9, z: -4.8 },
      { kind: 'plantbig', x: -7.8, z: -5.3 }, { kind: 'plantbig', x: -7.8, z: 5.2 },
      { kind: 'collider', x: 6.5, z: -1.2, w: 0.5, d: 0.4, h: 0.7 },
    ],
    items: [
      { id: 'papers', name: '書類の山', type: 'push', on: 'd1', dx: 0.8, dz: 0.3, points: 130, make: ['papers'], shout: 'バサバサバサー！', tip: '提出期限は今日。' },
      { id: 'officecoffee', name: '同僚のコーヒー', type: 'push', on: 'd2', dx: -0.75, dz: 0.35, points: 120, make: ['cup', 0x5a3a2a], color: 0x5a3a2a, shout: 'バシャッ！書類が茶色に！', tip: '机の端に置くのが悪い。' },
      { id: 'mouse', name: 'マウス', type: 'push', on: 'd3', dx: 0.9, dz: 0.15, fall: [1, 0], points: 100, make: ['mouse'], color: 0x333344, shout: 'カチャン！', tip: '本物のネズミではない。' },
      { id: 'pens', name: 'ペン立て', type: 'push', on: 'd4', dx: -0.9, dz: 0.2, fall: [-1, 0], points: 110, make: ['penstand'], color: PALETTE.blue, shout: 'ジャラララ！', tip: 'ペンが全部転がる。' },
      { id: 'trophy', name: '部長のゴルフトロフィー', type: 'push', on: 'cab', dx: -0.25, dz: 0.6, fall: [-1, 0], points: 260, make: ['trophy'], color: PALETTE.gold, shout: 'ガラーン！', tip: '右の棚の上。部長の宝物。' },
      { id: 'ocha', name: '会議のお茶', type: 'push', on: 'mtg', dx: 1.2, dz: 0.5, fall: [0, 1], points: 120, make: ['yunomi'], color: 0x5f8a4e, shout: 'ガチャン！会議中断！', tip: '会議テーブルの上。' },
      { id: 'officepc', name: 'キーボードに座る', type: 'hold', on: 'd1', dx: -0.3, dz: 0.05, hold: 3.0, points: 320, make: ['pc'], fx: { swap: true }, shout: 'jjjjjjjjjj', tip: '左奥の机。資料が消える。' },
      { id: 'buchopc', name: '部長のPCで寝る', type: 'hold', on: 'bdesk', dx: -0.4, dz: 0.05, hold: 3.2, points: 380, make: ['pc'], fx: { swap: true }, shout: 'スピー…（全社メール送信）', tip: '部長の机。あたたかい。' },
      { id: 'board', name: 'ホワイトボードに落書き', type: 'hold', x: -3.0, z: -5.0, hold: 2.6, points: 300, make: ['whiteboard', -0.95], fx: { swap: true }, shout: 'キュキュキュッ！', tip: '奥の壁のボード。ねこ参上。' },
      { id: 'cable', name: 'ケーブルをかじる', type: 'hold', x: 0.0, z: -1.5, hold: 2.4, points: 280, make: ['cable'], fx: { swap: true }, shout: 'バチバチッ！停電！', tip: '机の間の床。危ないのでマネしないでね。' },
      { id: 'shredder', name: 'シュレッダーで遊ぶ', type: 'hold', x: 6.5, z: -1.2, hold: 2.2, points: 250, make: ['shredder'], fx: { scatter: { c: 0xffffff, n: 18, r: 1.3, shape: 'strip' } }, shout: 'ガガガガガ！大事な書類が！', tip: 'ぐるぐる回して紙吹雪。' },
      { id: 'copy', name: 'コピー機連打', type: 'mash', on: 'printer', dx: 0, dz: 0.25, taps: 12, points: 260, make: ['copybutton'], fx: { scatter: { c: 0xffffff, n: 24, r: 2.2 } }, tapText: 'ガーッ', shout: '1000部コピー開始！', tip: 'コピー機に飛び乗って連打。' },
      { id: 'toner', name: 'トナーで足あと', type: 'paint', x: 1.2, z: 4.6, points: 50, paint: 0x1a2a4a, make: ['tray', 0x1a2a4a], shout: 'ペタペタ', tip: 'こぼれたトナーを踏んで歩く。' },
      { id: 'wig', name: '部長のカツラを隠す', type: 'carry', on: 'bdesk', dx: 0.9, dz: 0.35, points: 400, make: ['wig'], shout: '部長の秘密を握った！', tip: '部長の机の上。くわえて段ボールへ。' },
      { id: 'officebox', name: '段ボール箱', type: 'hide', x: -6.8, z: 4.0, make: ['hidebox'] },
    ],
    waypoints: [[-3, 0], [0.8, 0], [0.8, -3.5], [-3, -3.3], [-6.8, -3.5], [-6.8, 3.2], [-3, 3.8], [1, 4.6], [6.2, 0.8], [6.2, 4.8], [3.0, -1.5]],
    watchers: [
      { name: '山田さん', start: [-3, 0], skin: SKIN, hair: 0x1a1a1a, top: PALETTE.white, tie: PALETTE.blue, bottom: 0x2a2a3a, walk: 2.3, run: 4.2, view: 7.5, half: 0.65, prop: 'phone', phoneChance: 0.22, idleLines: ['メール返さなきゃ', '定時まだかな', 'コーヒー飲みたい'] },
      { name: '佐藤さん', start: [1, -3.5], skin: SKIN, hair: 0x6b3a1a, hairStyle: 'long', top: 0xffb3c7, skirt: 0x3b3b4a, bottom: 0x3b3b4a, walk: 2.3, run: 4.2, view: 7.5, half: 0.65, prop: 'phone', phoneChance: 0.22, idleLines: ['ランチどこ行こう', '資料できた〜'] },
      { name: '部長', start: [6.2, 4.8], skin: SKIN, hair: 0x3a3a3a, hairStyle: 'bald', top: PALETTE.white, jacket: 0x5a6270, tie: PALETTE.red, bottom: 0x5a6270, glasses: true, scale: 1.12, walk: 1.6, run: 3.4, view: 9.0, half: 0.5, prop: 'paper', phoneChance: 0.35, idleLines: ['ふむ…株価が…', 'ゴルフ行きたい', '今日の新聞は…'], noticeLines: ['なにごとだ！'] },
    ],
  },
  // ------------------------------------------------------------------ 5
  {
    id: 'mansion', name: 'セレブ邸のパーティー', sub: '最終決戦。被害総額は億を超える', time: 150, clearScore: 2600,
    hx: 9.0, hz: 6.5, floor: { kind: 'marble', c1: '#f4f0ea', c2: '#2a2630' }, wall: 0x7a1f3d, wallSide: 0x6a1834, sky: 0x120a10,
    start: [0, 5],
    furniture: [
      { kind: 'window', x: -5.0, w: 2.4, h: 1.6, y: 2.3, color: 0x2a3a6a }, { kind: 'window', x: 3.5, w: 2.2, h: 1.6, y: 2.3, color: 0x2a3a6a },
      { kind: 'frame', wall: 'left', z: -2.0, w: 1.4, h: 1.0, border: PALETTE.gold, color: 0x2a6a4a },
      { kind: 'rug', shape: 'rect', x: 0, z: 2.0, w: 7, d: 4.0, color: 0x8a1f3d, border: PALETTE.gold },
      { id: 'long', kind: 'clothtable', x: -3.2, z: -2.0, w: 4.5, d: 1.4, h: 0.8, cloth: PALETTE.white, runner: 0xc0203a },
      { id: 'cake', kind: 'roundtable', x: 3.6, z: -1.5, w: 1.5, d: 1.5, h: 0.8, color: PALETTE.white, leg: PALETTE.gold },
      { id: 'piano', kind: 'piano', x: 6.6, z: -4.6, w: 2.2, d: 1.4, h: 1.0 },
      { id: 'champ', kind: 'clothtable', x: -0.6, z: 2.4, w: 1.6, d: 1.0, h: 0.8, cloth: 0xffe0ee },
      { id: 'ped1', kind: 'pedestal', x: -8.0, z: -5.4, w: 0.8, d: 0.8, h: 1.0 },
      { id: 'ped2', kind: 'pedestal', x: 8.2, z: 2.6, w: 0.8, d: 0.8, h: 1.0 },
      { id: 'sofa', kind: 'sofa', x: -8.0, z: 2.5, w: 1.1, d: 2.6, h: 0.5, back: '-x', color: 0x8a1f3d, arm: 0x6a1834, pillow: PALETTE.gold },
      { kind: 'fountain', x: 1.0, z: -4.6 },
      { kind: 'chandelier', x: -3, z: -1 }, { kind: 'chandelier', x: 3.5, z: 0.8 },
      { kind: 'plantbig', x: 8.3, z: -1.0 },
    ],
    items: [
      { id: 'champagne', name: 'シャンパンタワー', type: 'push', on: 'champ', dx: 0, dz: 0.25, fall: [0, 1], points: 500, make: ['champagne'], color: 0xffe9a8, shout: 'ガシャシャシャーン！！', tip: 'パーティーの華。全部いく。' },
      { id: 'wcake', name: 'ウェディングケーキ', type: 'push', on: 'cake', dx: 0, dz: 0.4, fall: [0, 1], points: 450, make: ['weddingcake'], color: PALETTE.white, shout: 'ベッチャァァ！', tip: '3段重ね。入刀前に。' },
      { id: 'luxvase', name: '高級ツボ（3億円）', type: 'push', on: 'ped1', dx: 0, dz: 0, fall: [1, 0], points: 600, make: ['luxvase'], color: 0x1f4fa8, shout: 'パリーン…（3億円）', tip: '左奥の台座。お値段は考えない。' },
      { id: 'goldtrophy', name: '金のトロフィー', type: 'push', on: 'ped2', dx: 0, dz: 0, fall: [-1, 0], points: 350, make: ['trophy'], color: PALETTE.gold, shout: 'ガラーン！', tip: '右の台座。' },
      { id: 'wine', name: '赤ワイン', type: 'push', on: 'long', dx: -1.7, dz: 0.45, points: 150, make: ['wineglass'], color: 0x8a1030, shout: 'パリン！真っ赤！', tip: '長テーブルの左端。' },
      { id: 'candle', name: '燭台', type: 'push', on: 'long', dx: 0.6, dz: -0.45, fall: [0, -1], points: 200, make: ['candle'], color: PALETTE.gold, shout: 'ガシャーン！', tip: '火の元には気をつけて。' },
      { id: 'portrait', name: '肖像画で爪とぎ', type: 'hold', x: -2.5, z: -5.6, hold: 2.6, points: 320, make: ['portrait', -1.15], fx: { swap: true }, shout: 'バリバリ！ご先祖さまが！', tip: '奥の壁の肖像画。' },
      { id: 'velvet', name: 'ベルベットのカーテンでターザン', type: 'hold', x: -6.2, z: -5.6, hold: 2.6, points: 300, make: ['curtain', 0x8a1f3d, -1.15], fx: { tilt: 0.45, scatter: { c: 0x8a1f3d, n: 6, r: 0.8, shape: 'strip' } }, shout: 'アーアアーッ！', tip: '左奥の赤いカーテン。' },
      { id: 'chicken', name: 'ローストチキンつまみ食い', type: 'hold', on: 'long', dx: 1.4, dz: 0.2, hold: 3.0, points: 400, make: ['chicken'], fx: { swap: true }, shout: 'ガツガツ…うまいニャ！', tip: '長テーブルに乗って。' },
      { id: 'luxhair', name: '高級じゅうたんに毛玉', type: 'hold', x: 2.0, z: 2.0, hold: 2.2, points: 280, make: ['hairball'], fx: { swap: true }, shout: 'ゲボォ！（ペルシャ製）', tip: '赤いじゅうたんの上で。' },
      { id: 'luxsofa', name: '高級ソファで爪とぎ', type: 'hold', x: -7.0, z: 2.5, hold: 2.4, points: 300, make: ['marks', -0.42, 0.3, 0, 'x'], fx: { swap: true }, shout: 'バリバリ！（イタリア製）', tip: '左のソファの正面で。' },
      { id: 'pianomash', name: '鍵盤連打', type: 'mash', x: 6.6, z: -3.3, taps: 14, points: 300, make: ['none'], fx: {}, tapText: 'ポロン♪', shout: 'ねこふんじゃった〜♪', tip: 'グランドピアノの前でEを連打。' },
      { id: 'redwine', name: '赤ワインで足あと', type: 'paint', x: 4.6, z: 2.6, points: 50, paint: 0x8a1030, make: ['tray', 0x8a1030], shout: 'ペタペタ', tip: 'じゅうたんに赤い足あと。' },
      { id: 'ring', name: 'ダイヤの指輪を隠す', type: 'carry', x: -6.5, z: 4.6, points: 500, make: ['ring'], shout: 'キラーン！', tip: '夫人が落とした指輪。ギフト箱へ。' },
      { id: 'gift', name: 'ギフト箱', type: 'hide', x: 7.4, z: 5.2, make: ['hidebox', 0xe0303a, PALETTE.gold, PALETTE.gold] },
    ],
    waypoints: [[-3, 0.2], [1.2, 0.6], [1.2, -2.4], [-3, -4.4], [-6.5, -0.5], [-5, 4.8], [1.5, 4.8], [5.5, 1.6], [7.2, -1.6], [3.6, -4.0], [-1.5, 5.0]],
    watchers: [
      { name: '執事', start: [-4, 3], skin: SKIN, hair: 0xd0d0d0, top: PALETTE.white, jacket: 0x1e1e26, tie: 0x1e1e26, bottom: 0x1e1e26, mustache: true, walk: 2.5, run: 4.8, view: 8.5, half: 0.55, prop: 'tray', phoneChance: 0.12, idleLines: ['お飲み物はいかがですか', '……（直立不動）'], noticeLines: ['何事でございますか！'] },
      { name: 'メイド', start: [4, 3], skin: SKIN, hair: 0x6b3a1a, hairStyle: 'bun', top: 0x1e1e26, apron: PALETTE.white, skirt: 0x1e1e26, bottom: 0x1e1e26, walk: 2.5, run: 4.8, view: 7.5, half: 0.65, prop: 'tray', phoneChance: 0.2, idleLines: ['お皿を下げなきゃ', '忙しい忙しい'] },
      { name: 'セレブ夫人', start: [0, -2.6], skin: SKIN, hair: PALETTE.gold, hairStyle: 'long', top: 0xff6fa8, skirt: PALETTE.pink, bottom: PALETTE.pink, walk: 1.7, run: 3.6, view: 8.0, half: 0.7, prop: 'phone', phoneChance: 0.3, idleLines: ['オホホホ', 'このドレス、おいくら万円だと思う？', 'わたくしの猫ちゃんどこかしら'], noticeLines: ['まあ！なんですの！'] },
    ],
  },
];
// 図鑑の項目（隠れ箱を除き、group が同じものは1種類として数える）
const ZUKAN = [];
for (const st of STAGES) {
  const seen = new Set();
  for (const it of st.items) {
    if (it.type === 'hide') continue;
    const key = st.id + ':' + (it.group || it.id);
    if (seen.has(key)) continue; seen.add(key);
    ZUKAN.push({ key, stage: st, def: it, name: it.group ? st.groups[it.group] : it.name, type: it.type, points: it.points, tip: it.tip });
  }
}
function ZukanKey(st, it) { return st.id + ':' + (it.group || it.id); }
