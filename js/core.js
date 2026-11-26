'use strict';
// =====================================================================
// core.js : パラメータ管理表・汎用ヘルパ・効果音・セーブ・レンダラ
// =====================================================================

// ===================== パラメータ管理表（マジックナンバーはここに集約） =====================
const PARAMS = {
  CAT_SPEED: 4.4, CAT_JUMP: 6.3, CAT_RADIUS: 0.28, STEP_TOLERANCE: 0.25, GRAVITY: 18,
  INTERACT_RANGE: 1.1, INTERACT_HEIGHT_TOL: 0.65,
  PUSH_SPEED: 3.0, PUSH_UP: 2.6,
  OWNER_RADIUS: 0.45, STUCK_TIME: 8,
  SUS_SEEN_HOLD: 60,        // 長押し・連打いたずらを見られた時（毎秒）
  SUS_SEEN_PUSH: 40,        // 押し落としを見られた時
  SUS_SEEN_CARRY: 25,       // くわえて運ぶ／汚れた足を見られた時（毎秒）
  SUS_BOX_MOVE: 14,         // 動く箱を見られた時（毎秒）
  SUS_NEAR_MESS: 28,        // 現場の近くにいた時
  SUS_DECAY: 1.5,           // 自然減少（毎秒）
  NEAR_MESS_DIST: 3.4,
  CUTE_REDUCE: 16, CUTE_MIN: 4, CUTE_FATIGUE: 3, CUTE_DURATION: 1.3, CUTE_COOLDOWN: 9,
  BOX_SPEED_MUL: 0.45, BOX_DECAY_MUL: 3,
  TURN_CHANCE: 0.2, TURN_TIME: 1.1,
  IRRITATE_TIME: 45, IRRITATE_SPEED: 1.25,
  COMBO_WINDOW: 9, COMBO_STEP: 0.5, NEW_BONUS: 50,
  RESPAWN_TIME: 20, SHARD_COUNT: 12,
  REPAIR_LEAD: 6,           // 片付けから (RESPAWN_TIME - REPAIR_LEAD) 秒後に修理を頼む（歩き＋作業でおよそ RESPAWN_TIME に戻る）
  REPAIR_TIME: 2.6,         // 手で直す作業の秒数
  REPAIR_WALK_MUL: 1.2,     // 修理に向かう時の歩く速さ倍率
  REPAIR_FX_INTERVAL: 0.3,
  MASH_SEEN_WINDOW: 0.4,    // 最後の連打からこの秒数は「いたずら中」扱い
  PAINT_TIME: 9, PRINT_STEP: 0.5, PRINT_POINTS: 15, PRINT_MAX: 18,
  CAM_OFFSET_Y: 8.2, CAM_OFFSET_Z: 8.6, CAM_LERP: 4,
  PT_RATE: 0.1,             // スコア→いたずらpt の換算率
  FIRST_CLEAR_BONUS: 100, NEW_FIND_PT: 20, BUSTED_PT_MUL: 0.5,
  RANK_RATES: [0, 0.6, 1.0, 1.8, 2.8], // クリアスコアに対する称号の倍率
  AURA_INTERVAL: 0.08, AURA_LIFE: 0.9,
};
const RANK_NAMES = ['お利口ねこ', 'ちょいワルにゃんこ', '一人前の小悪魔', 'おうちの破壊神', '伝説の悪魔ねこ'];
const TYPE_LABELS = { push: '押し落とし', hold: '長押し', mash: '連打', carry: 'くわえて運ぶ', paint: '足あとスタンプ' };

// ===================== 汎用ヘルパ =====================
const $ = id => document.getElementById(id);
const Clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const Rand = (a, b) => a + Math.random() * (b - a);
const Pick = arr => arr[Math.floor(Math.random() * arr.length)];
const LerpAngle = (a, b, t) => { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };
const _matCache = {};
// 共有マテリアル（色が変わらない物用）
function Mat(c) { return _matCache[c] || (_matCache[c] = new THREE.MeshToonMaterial({ color: c })); }
// 個別マテリアル（着せ替えなどで色を変える物用）
function MatU(c) { return new THREE.MeshToonMaterial({ color: c }); }
function MatGlow(c, opacity = 1) { return new THREE.MeshBasicMaterial({ color: c, transparent: opacity < 1, opacity }); }
function Shadow(m) { m.castShadow = m.receiveShadow = true; return m; }
function Place(m, p, x, y, z) { m.position.set(x, y, z); p.add(m); return m; }
function AddBox(p, w, h, d, c, x, y, z) { return Place(Shadow(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : Mat(c))), p, x, y, z); }
function AddSphere(p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) { const m = Place(Shadow(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), typeof c === 'object' ? c : Mat(c))), p, x, y, z); m.scale.set(sx, sy, sz); return m; }
function AddCyl(p, rt, rb, h, c, x, y, z, seg = 18) { return Place(Shadow(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'object' ? c : Mat(c))), p, x, y, z); }
function AddCone(p, r, h, c, x, y, z, seg = 12) { return Place(Shadow(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), typeof c === 'object' ? c : Mat(c))), p, x, y, z); }
function AddTorus(p, r, t, c, x, y, z) { return Place(Shadow(new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 24), typeof c === 'object' ? c : Mat(c))), p, x, y, z); }
function AddOcta(p, r, c, x, y, z) { return Place(Shadow(new THREE.Mesh(new THREE.OctahedronGeometry(r), typeof c === 'object' ? c : Mat(c))), p, x, y, z); }
function NewGroup(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; }
// 文字や絵を描いたキャンバステクスチャ
function CanvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); return t; }
function Disposable(obj) { obj.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }

// ===================== 効果音（WebAudioで簡易生成） =====================
const Sfx = {
  Muted: false,
  get _ctx() { return AudioMgr.Ctx; }, // 効果音は AudioMgr の SE 音量に従う
  Init() { AudioMgr.Init(); },
  Tone(f1, f2, dur, type = 'square', vol = 0.06, delay = 0) {
    const c = this._ctx; if (!c || this.Muted) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(AudioMgr.SeOut); o.start(t); o.stop(t + dur);
  },
  Crash() {
    const c = this._ctx; if (!c || this.Muted) return;
    const len = c.sampleRate * 0.5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.25;
    s.buffer = buf; s.connect(g); g.connect(AudioMgr.SeOut); s.start();
    this.Tone(1800, 600, 0.2, 'triangle', 0.05);
  },
  Meow() { this.Tone(650, 1050, 0.12, 'triangle', 0.08); this.Tone(1050, 480, 0.28, 'triangle', 0.08, 0.12); },
  Jump() { this.Tone(300, 700, 0.12, 'sine', 0.06); },
  Alert() { this.Tone(500, 1200, 0.15, 'square', 0.05); },
  Point() { this.Tone(900, 1600, 0.1, 'square', 0.04); },
  Ding() { this.Tone(1500, 1480, 0.5, 'sine', 0.06); },
  Tap() { this.Tone(400, 250, 0.06, 'square', 0.04); },
  Click() { AudioMgr.PlaySe('click'); },
  Buy() { [0, 0.08, 0.16].forEach((d, i) => this.Tone(700 + i * 250, 900 + i * 250, 0.12, 'square', 0.045, d)); },
  Fanfare() { [523, 659, 784, 1046].forEach((f, i) => this.Tone(f, f * 1.01, 0.18, 'square', 0.05, i * 0.12)); },
};

// ===================== セーブデータ（端末内＋アカウント保存） =====================
const SAVE_KEY = 'bokujanainya_save_v2';
const Save = {
  Data: null,
  _doc: null, _writing: false, _dirty: false, _timer: 0,
  OnRemoteLoaded: null, // リモートの方が新しかった時に呼ばれる
  _Default() { return { Pt: 0, Owned: [], Equip: {}, Found: {}, Best: {}, Cleared: {}, Plays: 0, Updated: 0, Settings: {}, Counts: {} }; },
  _Normalize(d) {
    const n = Object.assign(this._Default(), d || {});
    // 欠けた装備や初期アイテムを補う
    for (const it of SHOP_ITEMS) if (it.price === 0 && !n.Owned.includes(it.id)) n.Owned.push(it.id);
    n.Equip = Object.assign({}, DEFAULT_EQUIP, n.Equip);
    // 設定の版が古い（初期値変更前）なら新しい初期値にそろえる
    if (!n.Settings || n.Settings.Ver !== AUDIO_PARAMS.SETTINGS_VER) n.Settings = {};
    n.Settings = Object.assign({ Bgm: AUDIO_PARAMS.DEFAULT_BGM, Se: AUDIO_PARAMS.DEFAULT_SE, Ver: AUDIO_PARAMS.SETTINGS_VER }, n.Settings);
    return n;
  },
  Load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { d = null; }
    this.Data = this._Normalize(d);
  },
  Write() {
    this.Data.Updated = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.Data)); } catch (e) { /* 保存できない環境 */ }
    this._dirty = true; clearTimeout(this._timer); this._timer = setTimeout(() => this._Flush(), 1200);
  },
  // アカウント側の保存（1ドキュメントずつ順番に書く）
  async _Flush() {
    if (!this._doc || this._writing || !this._dirty) return;
    this._writing = true; this._dirty = false;
    try { await this._doc.set(JSON.parse(JSON.stringify(this.Data))); } catch (e) { /* 書けない時は端末保存のみ */ }
    this._writing = false;
    if (this._dirty) this._Flush();
  },
  async ConnectRemote() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const db = await window.claude.use('db'); const user = await window.claude.use('user');
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      this._doc = db.doc('data/users/' + id + '/save');
      const snap = await this._doc.get();
      if (snap.exists) {
        const remote = snap.data();
        if (remote && (remote.Updated || 0) > (this.Data.Updated || 0)) {
          this.Data = this._Normalize(JSON.parse(JSON.stringify(remote)));
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.Data)); } catch (e) { /* noop */ }
          if (this.OnRemoteLoaded) this.OnRemoteLoaded();
          return;
        }
      }
      this._dirty = true; this._Flush();
    } catch (e) { this._doc = null; }
  },
};

// ===================== レンダラとシーン =====================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
const gameScene = new THREE.Scene();
const menuScene = new THREE.Scene();

// モニタ・ホワイトボード・肖像画などの絵（キャンバスで描く）
function DrawLines(g, lines, color, font, x0, y0, lh) { g.fillStyle = color; g.font = font; lines.forEach((l, i) => g.fillText(l, x0, y0 + i * lh)); }
const TEX = {
  MonitorNormal: CanvasTex(256, 160, (g, w, h) => { g.fillStyle = '#1b2233'; g.fillRect(0, 0, w, h); DrawLines(g, ['// しめきり今日', 'function Work() {', '  Save();', '}', '// がんばる'], '#7fe0a8', '18px monospace', 12, 28, 26); }),
  MonitorMessed: CanvasTex(256, 160, (g, w, h) => { g.fillStyle = '#1d3fd1'; g.fillRect(0, 0, w, h); DrawLines(g, ['jjjjjjjjjjjjjjjjj', ';;;;;;;;:::::::::', 'ｆｆｆｆｆｆｆｆｆ', '保存せずに終了しました', 'ﾆｬｰｰｰｰｰｰｰｰｰ'], '#fff', '18px monospace', 12, 28, 26); }),
  Board: CanvasTex(256, 150, (g, w, h) => { g.fillStyle = '#fbfdff'; g.fillRect(0, 0, w, h); DrawLines(g, ['今期の目標', '売上 120%', '残業ゼロ（ムリ）'], '#2a4cc9', '22px sans-serif', 16, 38, 34); }),
  BoardDoodle: CanvasTex(256, 150, (g, w, h) => {
    g.fillStyle = '#fbfdff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0245e'; g.lineWidth = 5;
    g.beginPath(); g.arc(80, 82, 42, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(45, 55); g.lineTo(50, 20); g.lineTo(72, 42); g.moveTo(115, 55); g.lineTo(110, 20); g.lineTo(88, 42); g.stroke();
    g.fillStyle = '#e0245e'; g.beginPath(); g.arc(65, 78, 5, 0, 7); g.arc(95, 78, 5, 0, 7); g.fill();
    DrawLines(g, ['ねこ', '参上!!'], '#e0245e', 'bold 30px sans-serif', 140, 70, 40);
  }),
  Portrait: CanvasTex(160, 200, (g, w, h) => {
    g.fillStyle = '#3a2a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd2b0'; g.beginPath(); g.ellipse(80, 90, 38, 46, 0, 0, 7); g.fill();
    g.fillStyle = '#f2c94c'; g.beginPath(); g.ellipse(80, 58, 48, 30, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#ff4f8b'; g.fillRect(30, 150, 100, 60); g.fillStyle = '#222'; g.fillRect(64, 86, 6, 6); g.fillRect(90, 86, 6, 6);
    g.fillStyle = '#c0306a'; g.fillRect(70, 112, 20, 4);
  }),
};

// ===================== 演出用 DOM（ポップアップ） =====================
const fxLayer = $('fx');
function ToScreen(v) { const p = v.clone().project(camera); return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight }; }
function Popup(text, world, cls = '') {
  const s = ToScreen(world); const el = document.createElement('div');
  el.className = 'pop stroke ' + cls; el.textContent = text; el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
  fxLayer.appendChild(el); setTimeout(() => el.remove(), 1300);
}
function ClearPopups() { fxLayer.querySelectorAll('.pop').forEach(e => e.remove()); }
