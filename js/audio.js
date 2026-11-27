'use strict';
// =====================================================================
// audio.js : BGM・SE の管理（クロスフェード、ポーズ中の音量ダウン、音量設定）
//   BGM は <audio> をストリーミング再生し、WebAudio の GainNode で音量を制御する
//   （iOS でも音量変更が効くように MediaElementSource 経由にしている）
// =====================================================================
const SOUND_FILES = {
  title: 'audio/title.mp3', shop: 'audio/shop.mp3',
  stage1: 'audio/stage1.mp3', stage2: 'audio/stage2.mp3', stage3: 'audio/stage3.mp3', stage4: 'audio/stage4.mp3', stage5: 'audio/stage5.mp3',
  gameOver: 'audio/gameOver.mp3', gameClear: 'audio/gameClear.mp3', click: 'audio/click.mp3',
  cat1: 'audio/cat1.mp3', cat2: 'audio/cat2.mp3', cat3: 'audio/cat3.mp3', cat4: 'audio/cat4.mp3', cat5: 'audio/cat5.mp3',
};
const AUDIO_PARAMS = {
  BGM_FADE_OUT: 0.8,     // BGM切り替え時のフェードアウト秒数
  BGM_FADE_IN: 1.0,      // BGM切り替え時のフェードイン秒数
  JINGLE_FADE_OUT: 0.3,  // ジングル前にBGMを消す秒数
  PAUSE_DUCK: 0.35,      // ポーズ中のBGM音量倍率
  DUCK_TIME: 0.25,
  CLICK_OFFSET: 0.11,    // click.mp3 冒頭の無音をとばす秒数
  SE_DEDUPE: 0.05,       // 同じSEをこの秒数以内に重ねて鳴らさない
  WATCHDOG_MS: 1500,     // BGMが止まっていないか確認する間隔
  DEFAULT_BGM: 0.5, DEFAULT_SE: 0.5, SETTINGS_VER: 2, // 初期値を変えたら SETTINGS_VER を上げる
};

// file:// で開いた時（zipを展開して直接開いた時など）は、音声ファイルを WebAudio に通すと無音になり、
// fetch も失敗する。その場合は <audio> 要素の volume で音量を制御する「要素モード」に切り替える
const AUDIO_ELEMENT_MODE = location.protocol === 'file:';
const AUDIO_TICK_MS = 30;     // 要素モードのフェード更新間隔
const CLICK_POOL_SIZE = 4;    // 要素モードで SE を重ねて鳴らすための <audio> の数
const CAT_VOICES = ['cat1', 'cat2', 'cat3', 'cat4', 'cat5']; // ごろにゃんの鳴き声

const AudioMgr = {
  Ctx: null, _bgmBus: null, _seBus: null, _tracks: {}, _current: null, _wanted: null,
  _buffers: {}, _lastSe: {}, _duck: 1, _duckNow: 1, _ticker: 0, _sePool: {}, _sePoolIdx: 0,
  Blocked: false, OnBlockedChange: null,
  // ページを開いたらすぐ呼ぶ。ブラウザに止められた時は、最初の操作（Unlock）で鳴らし直す
  Init() {
    if (this.Ctx) { if (this.Ctx.state === 'suspended') this.Ctx.resume().catch(() => {}); return; }
    try { this.Ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.Ctx = null; return; }
    this._bgmBus = this.Ctx.createGain(); this._bgmBus.connect(this.Ctx.destination);
    this._seBus = this.Ctx.createGain(); this._seBus.connect(this.Ctx.destination);
    this.ApplyVolumes();
    if (AUDIO_ELEMENT_MODE) {
      this._lastTick = performance.now();
      this._ticker = setInterval(() => { const n = performance.now(); this._Tick((n - this._lastTick) / 1000); this._lastTick = n; }, AUDIO_TICK_MS);
      for (const n of ['click', ...CAT_VOICES]) this._SePool(n); // 先読み
    }
    else for (const n of ['click', ...CAT_VOICES]) this._LoadBuffer(n);
    if (this._wanted) { const w = this._wanted; this._wanted = null; this.PlayBgm(w.name, w.opts); }
    if (this.Ctx.state !== 'running') this._SetBlocked(true);
    this.Ctx.onstatechange = () => this._Check();
    // 見張り：再生されているはずのBGMが止まっていたら鳴らし直す（「たまに流れない」対策）
    setInterval(() => this._Check(true), AUDIO_PARAMS.WATCHDOG_MS);
  },
  _SetBlocked(v) { if (this.Blocked === v) return; this.Blocked = v; if (this.OnBlockedChange) this.OnBlockedChange(v); },
  _ShouldPlay(t) { return t && !(t.el.ended && !t.el.loop); },
  _TryPlay(t) {
    const p = t.el.play();
    if (p && p.then) p.then(() => { if (this.Ctx && this.Ctx.state === 'running') this._SetBlocked(false); }).catch(() => this._SetBlocked(true));
  },
  // 状態チェック：止まっていれば再開を試みる
  _Check(retry = false) {
    if (!this.Ctx || document.hidden) return;
    const t = this._current, running = this.Ctx.state === 'running';
    if (running && (!t || !t.el.paused || !this._ShouldPlay(t))) this._SetBlocked(false);
    if (retry && t && t.el.paused && this._ShouldPlay(t)) this._TryPlay(t);
    if (!running && retry) this.Ctx.resume().catch(() => {});
  },
  // ユーザー操作のたびに呼ぶ：止められていた音を確実に鳴らす
  Unlock() {
    if (!this.Ctx) this.Init();
    if (!this.Ctx) return;
    if (this.Ctx.state !== 'running') this.Ctx.resume().then(() => this._Check()).catch(() => {});
    const t = this._current;
    if (t && t.el.paused && this._ShouldPlay(t)) this._TryPlay(t);
    else this._Check();
  },
  get Settings() { return Save.Data.Settings; },
  ApplyVolumes() {
    if (!this.Ctx) return;
    const now = this.Ctx.currentTime, s = this.Settings;
    this._bgmBus.gain.cancelScheduledValues(now); this._bgmBus.gain.setTargetAtTime(s.Bgm * this._duck, now, AUDIO_PARAMS.DUCK_TIME / 3);
    this._seBus.gain.cancelScheduledValues(now); this._seBus.gain.setValueAtTime(s.Se, now);
  },
  SetDuck(on) { const d = on ? AUDIO_PARAMS.PAUSE_DUCK : 1; if (d === this._duck) return; this._duck = d; this.ApplyVolumes(); },
  get SeOut() { return this._seBus || (this.Ctx && this.Ctx.destination); },
  async _LoadBuffer(name) {
    try { const res = await fetch(SOUND_FILES[name]); const arr = await res.arrayBuffer(); this._buffers[name] = await this.Ctx.decodeAudioData(arr); } catch (e) { /* 読めない時は要素モードで鳴らす */ }
  },
  // BGMのトラック（<audio>要素）は1曲につき1つだけ作って使い回す
  _Track(name) {
    let t = this._tracks[name];
    if (!t) {
      const el = new Audio(SOUND_FILES[name]); el.preload = 'auto';
      t = this._tracks[name] = { name, el, g: null, vol: 0, target: 0, rate: 0, stopTimer: 0 };
      if (AUDIO_ELEMENT_MODE) el.volume = 0;
      else { t.g = this.Ctx.createGain(); t.g.gain.value = 0; this.Ctx.createMediaElementSource(el).connect(t.g); t.g.connect(this._bgmBus); }
    }
    return t;
  },
  // トラック音量（0〜1）を dur 秒かけて target へ
  _FadeTo(t, target, dur) {
    if (AUDIO_ELEMENT_MODE) { t.target = target; t.rate = dur > 0 ? Math.abs(target - t.vol) / dur : Infinity; if (!isFinite(t.rate)) { t.vol = target; this._Tick(0); } return; }
    const g = t.g.gain, now = this.Ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(target, now + dur);
  },
  _SetNow(t, v) {
    if (AUDIO_ELEMENT_MODE) { t.vol = t.target = v; this._Tick(0); return; }
    const g = t.g.gain, now = this.Ctx.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(v, now);
  },
  // 要素モード：フェードと音量設定を <audio>.volume に反映
  _Tick(dt) {
    const s = this.Settings, k = Math.min(1, dt / Math.max(0.001, AUDIO_PARAMS.DUCK_TIME));
    this._duckNow += (this._duck - this._duckNow) * (dt > 0 ? k : 1);
    for (const t of Object.values(this._tracks)) {
      if (t.vol !== t.target) { const step = t.rate * dt; t.vol = Math.abs(t.target - t.vol) <= step ? t.target : t.vol + Math.sign(t.target - t.vol) * step; }
      t.el.volume = Clamp(t.vol * s.Bgm * this._duckNow, 0, 1);
    }
  },
  _FadeOutAndStop(t, dur) {
    this._FadeTo(t, 0, dur); clearTimeout(t.stopTimer);
    t.stopTimer = setTimeout(() => { if (this._current !== t) t.el.pause(); }, dur * 1000 + 60);
  },
  // name の BGM へ切り替える。同じ曲が鳴っていれば何もしない（restart で頭から）
  PlayBgm(name, opts = {}) {
    const { loop = true, restart = false, fadeIn = AUDIO_PARAMS.BGM_FADE_IN, fadeOut = AUDIO_PARAMS.BGM_FADE_OUT } = opts;
    if (!this.Ctx) { this._wanted = { name, opts }; return; }
    const cur = this._current;
    if (cur && cur.name === name && !restart && !cur.el.paused) return;
    if (cur && cur.name !== name) this._FadeOutAndStop(cur, fadeOut);
    const t = this._Track(name); clearTimeout(t.stopTimer);
    if (restart || t !== cur || t.el.paused) { try { t.el.currentTime = 0; } catch (e) { /* 未ロード */ } }
    t.el.loop = loop;
    this._SetNow(t, fadeIn > 0 ? 0 : 1);
    if (fadeIn > 0) this._FadeTo(t, 1, fadeIn);
    this._current = t; this._TryPlay(t);
  },
  StopBgm(fade = AUDIO_PARAMS.BGM_FADE_OUT) {
    this._wanted = null;
    if (!this.Ctx || !this._current) return;
    const t = this._current; this._current = null; this._FadeOutAndStop(t, fade);
  },
  // ゲームオーバー／クリア：BGMをさっと消してジングルを1回だけ流す
  PlayJingle(name) {
    if (!this.Ctx) return;
    if (this._current && this._current.name !== name) { const old = this._current; this._current = null; this._FadeOutAndStop(old, AUDIO_PARAMS.JINGLE_FADE_OUT); }
    this.PlayBgm(name, { loop: false, restart: true, fadeIn: 0 });
  },
  _SePool(name) { return this._sePool[name] || (this._sePool[name] = Array.from({ length: CLICK_POOL_SIZE }, () => { const el = new Audio(SOUND_FILES[name]); el.preload = 'auto'; return el; })); },
  // 猫の鳴き声をランダムに1つ（直前と同じ声は避ける）
  PlayCatVoice() {
    let n; do { n = Pick(CAT_VOICES); } while (n === this._lastCat && CAT_VOICES.length > 1);
    this._lastCat = n; this.PlaySe(n);
  },
  PlaySe(name) {
    if (!this.Ctx) return;
    const now = performance.now() / 1000;
    if (now - (this._lastSe[name] || -1) < AUDIO_PARAMS.SE_DEDUPE) return;
    this._lastSe[name] = now;
    const offset = name === 'click' ? AUDIO_PARAMS.CLICK_OFFSET : 0;
    const buf = this._buffers[name];
    if (buf) { const src = this.Ctx.createBufferSource(); src.buffer = buf; src.connect(this._seBus); src.start(0, offset); return; }
    // バッファが無い（file:// など）時は <audio> を順番に使い回して鳴らす
    const pool = this._SePool(name), el = pool[this._sePoolIdx++ % pool.length];
    el.volume = Clamp(this.Settings.Se, 0, 1);
    try { el.currentTime = offset; } catch (e) { /* 未ロード */ }
    const p = el.play(); if (p && p.catch) p.catch(() => {});
  },
};

// 最初の操作で音を有効にする
{
  // iPhoneは touchend／click でないと音の許可が出ないことがあるので、いろいろな操作で試す
  const Unlock = () => AudioMgr.Unlock();
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click']) addEventListener(ev, Unlock, { capture: true, passive: true });
  // ボタンを押したら click を鳴らす（ゲーム中のタッチボタンは click イベントが出ないので鳴らない）
  addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) AudioMgr.PlaySe('click'); }, { capture: true });
  // タブを隠したらBGMを止め、戻ったら再開
  document.addEventListener('visibilitychange', () => {
    if (!AudioMgr.Ctx) return;
    if (document.hidden) AudioMgr.Ctx.suspend().catch(() => {}); else AudioMgr.Ctx.resume().then(() => AudioMgr._Check(true)).catch(() => {});
  });
}
