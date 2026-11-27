'use strict';
// =====================================================================
// ui.js : 画面遷移（タイトル/ステージセレクト/インゲーム/ポーズ/リザルト/図鑑/ショップ）・入力・メインループ
// =====================================================================
const HexCss = c => '#' + c.toString(16).padStart(6, '0');

// ===================== メニュー用シーン（タイトル・ショップの猫） =====================
const MenuStage = {
  Init() {
    menuScene.background = new THREE.Color(0x3a2030);
    menuScene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a5a70, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 0.6); sun.position.set(3, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); menuScene.add(sun);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 48), Mat(0x4a2a3c)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; menuScene.add(floor);
    AddCyl(menuScene, 1.5, 1.6, 0.25, PALETTE.pink, 0, 0.125, 0, 40); AddTorus(menuScene, 1.55, 0.08, PALETTE.yellow, 0, 0.25, 0).rotation.x = Math.PI / 2;
    // 背景にちらばる家具っぽいもの
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = Rand(5, 9); AddBox(menuScene, Rand(0.4, 1.2), Rand(0.4, 2.2), Rand(0.4, 1.2), Pick([0x9fd8cb, 0xffd23f, 0xff9ec0, 0x8fd3ff, 0xc98a52]), Math.cos(a) * r, 0.6, Math.sin(a) * r - 4); }
    this.Cat = new CatModel(menuScene); this.Cat.Root.position.y = 0.25;
    this.Aura = new AuraEmitter(menuScene); this.Yaw = -0.5; this._dragYaw = 0;
  },
  Apply(equip) { this.Cat.ApplyLook(equip); },
  Update(dt) {
    this.Yaw += dt * 0.4;
    this.Cat.Root.rotation.y = this.Yaw + this._dragYaw;
    this.Cat.Animate(dt, { moving: false });
    this.Aura.Update(dt, this.Cat.AuraId, new THREE.Vector3(0, 0.25, 0), true);
  },
};

// ===================== タイトル背景（ランダムなステージ） =====================
// タイトル・ステージセレクト・タイトルから開いた図鑑の背景。ゲームを始めると破棄し、次にタイトルへ戻った時に別のステージを抽選する
const TitleBg = {
  Root: null, Stage: null, Cat: null, Watchers: [], _t: 0,
  Ensure() {
    if (this.Root) return;
    const st = this.Stage = Pick(STAGES); const b = BuildStage(st); this.Root = b.root;
    // 家具とかぶらない、手前中央寄りの空き場所を探す
    const free = (x, z) => b.cols.every(f => Math.abs(x - f.x) > f.w / 2 + 0.9 || Math.abs(z - f.z) > f.d / 2 + 0.9);
    let spot = [0, st.hz * 0.35];
    search: for (const dz of [0.35, 0.2, 0.5, 0.05]) for (const x of [0, 1.5, -1.5, 3, -3]) { if (free(x, st.hz * dz)) { spot = [x, st.hz * dz]; break search; } }
    this.Cat = new CatModel(this.Root); this.Cat.ApplyLook(Save.Data.Equip);
    this.Cat.Root.position.set(spot[0], 0, spot[1]); // ゲーム中と同じ大きさで舞台の真ん中に
    // 見張り役は飾りとして立たせておく（キョロキョロするだけ）
    this.Watchers = st.watchers.map(cfg => { const w = new Watcher(this.Root, cfg, st.waypoints); w.Reset(cfg.start); w.State = 'pause'; w._base = Rand(0, Math.PI * 2); return w; });
    this._t = Rand(0, 20);
    $('titleStage').textContent = 'いまの舞台：' + st.name;
  },
  Dispose() {
    if (!this.Root) return;
    gameScene.remove(this.Root); Disposable(this.Root); this.Watchers.forEach(w => w.Dispose());
    this.Root = null; this.Watchers = []; this.Cat = null;
  },
  ApplyLook(equip) { if (this.Cat) this.Cat.ApplyLook(equip); },
  Update(dt) {
    this._t += dt; const st = this.Stage, t = this._t;
    this.Cat.Root.rotation.y = Math.sin(t * 0.5) * 0.6; // 正面を向いて首をかしげる
    this.Cat.Animate(dt, {});
    this.Watchers.forEach(w => { w.Yaw = w._base + Math.sin(t * 0.7 + w._base) * 1.2; w._Animate(false); });
    (this.Root.userData.decorCats || []).forEach(m => m.Animate(dt, {}));
    // 部屋の手前からゆっくり左右に見渡す
    camera.clearViewOffset();
    const far = Math.max(1, innerHeight / innerWidth * 1.1); // 縦長画面では引いて部屋全体を入れる
    camera.position.set(Math.sin(t * 0.12) * st.hx * 0.45, (7.5 + st.hz * 0.2) * far, st.hz * 0.35 + (st.hz + 1.5) * far);
    camera.lookAt(Math.sin(t * 0.09) * 1.2, 0.3, st.hz * 0.1);
  },
};

// ===================== 入力 =====================
const keys = {}; const input = { move: new THREE.Vector3(), actionHeld: false, actionPressed: false, jumpPressed: false, cutePressed: false };
const ACTION_KEYS = ['KeyE', 'KeyJ', 'Enter'], CUTE_KEYS = ['KeyQ', 'KeyK'];
const joy = { x: 0, y: 0, id: null };
const isTouch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
function ReadMove() {
  const x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
  const z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y;
  input.move.set(x, 0, z); if (input.move.lengthSq() > 1) input.move.normalize();
}

// ===================== 画面管理 =====================
const Ui = {
  Screen: 'title', Session: null, StageIndex: 0, _zukanReturn: 'title', _zukanTab: 0, _shopSlot: 'fur', _shopSel: null,
  Show(name) {
    this.Screen = name;
    if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur(); // 画面を替えたら勝手にフォーカス枠を出さない
    const map = { title: 'title', select: 'select', game: 'hud', pause: 'pause', result: 'result', zukan: 'zukan', shop: 'shop' };
    for (const id of ['title', 'select', 'hud', 'pause', 'result', 'zukan', 'shop']) $(id).classList.toggle('hidden', id !== map[name]);
    if (name === 'pause' || name === 'result') $('hud').classList.remove('hidden');
    $('touch').classList.toggle('hidden', !(isTouch && name === 'game'));
    if (name !== 'game') { $('prompt').style.display = 'none'; input.actionHeld = false; $('vignette').style.opacity = 0; }
    if (!['game', 'pause', 'result'].includes(name)) { $('catBubble').style.display = 'none'; ScreenFx.ClearTop(); }
    const inGame = ['game', 'pause', 'result'].includes(name) || (name === 'zukan' && this._zukanReturn === 'pause');
    fxLayer.style.display = name === 'zukan' ? 'none' : '';
    if (!inGame && this.Session && name !== 'zukan') { this.Session.Dispose(); this.Session = null; }
    this.UpdatePt(); this._UpdateBgm(name);
    if (name === 'title') TitleBg.ApplyLook(Save.Data.Equip);
    if (name === 'select') this.RenderSelect();
    if (name === 'zukan') { this.CloseZukanDetail(); this.RenderZukan(); }
    if (name === 'shop') { this._shopSel = Save.Data.Equip[this._shopSlot]; this.RenderShop(); }
  },
  // 画面ごとのBGM（ステージ曲は StartStage、ジングルは GameSession.End で鳴らす）
  _UpdateBgm(name) {
    const overGame = name === 'pause' || (name === 'zukan' && this._zukanReturn === 'pause');
    AudioMgr.SetDuck(overGame); // ポーズ中はステージ曲を小さく流し続ける
    if (name === 'title' || name === 'select' || (name === 'zukan' && this._zukanReturn === 'title')) AudioMgr.PlayBgm('title');
    else if (name === 'shop') AudioMgr.PlayBgm('shop');
  },
  // ---- 設定（音量） ----
  OpenSettings() {
    const s = Save.Data.Settings;
    $('volBgm').value = Math.round(s.Bgm * 100); $('volSe').value = Math.round(s.Se * 100); this._ShowVolumes();
    $('settings').classList.remove('hidden');
  },
  CloseSettings() { $('settings').classList.add('hidden'); Save.Write(); },
  get SettingsOpen() { return !$('settings').classList.contains('hidden'); },
  _ShowVolumes() { $('volBgmV').textContent = $('volBgm').value + '%'; $('volSeV').textContent = $('volSe').value + '%'; },
  UpdatePt() { const t = Save.Data.Pt.toLocaleString() + ' pt'; $('titlePt').textContent = t; $('selPt').textContent = t; $('shPt').textContent = t; },
  IsUnlocked(i) { return i === 0 || !!Save.Data.Cleared[STAGES[i - 1].id]; },
  // ---- ステージセレクト ----
  RenderSelect() {
    const list = $('stageList'); list.textContent = '';
    STAGES.forEach((st, i) => {
      const unlocked = this.IsUnlocked(i), best = Save.Data.Best[st.id] || 0;
      const kinds = ZUKAN.filter(z => z.stage === st), found = kinds.filter(z => Save.Data.Found[z.key]).length;
      // <button> は中身の高さで伸びないブラウザがあるので、div をボタンとして使う
      const card = document.createElement('div'); card.className = 'panel scard' + (unlocked ? '' : ' locked');
      card.setAttribute('role', 'button'); card.tabIndex = 0;
      const thumb = document.createElement('div'); thumb.className = 'thumb';
      thumb.style.background = `repeating-linear-gradient(-45deg,${HexCss(st.wall)} 0 18px,${HexCss(st.wallSide)} 18px 36px)`;
      const num = document.createElement('span'); num.className = 'num'; num.textContent = 'STAGE ' + (i + 1); thumb.appendChild(num);
      if (Save.Data.Cleared[st.id]) { const bd = document.createElement('span'); bd.className = 'chip ok badge'; bd.textContent = 'クリア済み'; thumb.appendChild(bd); }
      const body = document.createElement('div'); body.className = 'sbody';
      const h = document.createElement('h3'); h.textContent = st.name;
      const p = document.createElement('p'); p.textContent = st.sub;
      const meta = document.createElement('div'); meta.className = 'meta';
      const chips = ['見張り：' + st.watchers.map(w => w.name).join('・'), '制限 ' + st.time + '秒', 'クリア ' + st.clearScore.toLocaleString() + '点', '図鑑 ' + found + '/' + kinds.length, best ? 'ベスト ' + best.toLocaleString() + '点（' + RankNameFor(st, best) + '）' : 'まだ遊んでいない'];
      chips.forEach(t => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = t; meta.appendChild(c); });
      body.append(h, p, meta); card.append(thumb, body);
      if (!unlocked) { const l = document.createElement('div'); l.className = 'lock'; l.textContent = '前のステージを ' + STAGES[i - 1].clearScore.toLocaleString() + '点以上でクリアすると解放'; card.appendChild(l); card.setAttribute('aria-disabled', 'true'); }
      const go = () => { if (!unlocked) { Sfx.Tone(200, 150, 0.15); return; } Sfx.Click(); this.StartStage(i); };
      card.addEventListener('click', go);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      list.appendChild(card);
    });
  },
  // ---- インゲーム ----
  StartStage(i) {
    Sfx.Init();
    if (this.Session) this.Session.Dispose();
    TitleBg.Dispose(); // ステージは同じ gameScene に作るので背景は片付ける
    this.StageIndex = i; const st = STAGES[i];
    this.Session = new GameSession(st); this.Session.OnEnd = r => this.ShowResult(r);
    $('stageName').textContent = 'STAGE ' + (i + 1) + '　' + st.name; $('pauseStage').textContent = 'STAGE ' + (i + 1) + '　' + st.name;
    camPos.set(st.start[0], 10, st.start[1] + 12);
    AudioMgr.PlayBgm(STAGES[i].bgm || 'stage' + (i + 1), { restart: true }); // 6面以降は既存の曲を使い回す
    this.Show('game'); Sfx.Meow();
  },
  Pause() { if (this.Screen === 'game' && this.Session && this.Session.State === 'play') { Sfx.Click(); this.Show('pause'); } },
  Resume() { if (this.Screen === 'pause') { Sfx.Click(); this.Show('game'); } },
  ShowResult(r) {
    const s = this.Session, st = s.Stage;
    $('resHead').textContent = r.busted ? 'バレた！' : (r.cleared ? 'ステージクリア！' : 'タイムアップ…');
    $('resScore').textContent = r.score.toLocaleString() + ' 点';
    $('rank').textContent = (r.busted ? '（お説教中の）' : '') + RankNameFor(st, r.score);
    const banner = $('resBanner'); banner.textContent = '';
    const msgs = []; if (r.isBest) msgs.push('ベスト更新！'); if (r.firstClear && STAGES[this.StageIndex + 1]) msgs.push('次のステージ解放！');
    if (!r.cleared && !r.busted) msgs.push('クリアまであと ' + (st.clearScore - r.score).toLocaleString() + '点');
    msgs.forEach(m => { const b = document.createElement('div'); b.className = 'banner'; b.textContent = m; banner.appendChild(b); banner.appendChild(document.createTextNode(' ')); });
    const box = $('resStats'); box.textContent = '';
    const line = (k, v) => { const d = document.createElement('div'); d.className = 'ptline'; const a = document.createElement('span'); a.textContent = k; const b = document.createElement('span'); b.textContent = v; d.append(a, b); box.appendChild(d); };
    line('いたずら回数', s.Count + ' 回'); line('最大コンボ', s.MaxCombo + ' コンボ'); line('ごろにゃんで許された', s.CuteSaves + ' 回');
    line('このステージの図鑑', s.Kinds.filter(k => Save.Data.Found[k]).length + ' / ' + s.Kinds.length + ' 種類');
    line('スコア分のいたずらpt' + (r.busted ? '（お説教で半分）' : ''), '+' + r.pt + ' pt');
    if (r.firstClear) line('初クリアボーナス', '+' + PARAMS.FIRST_CLEAR_BONUS + ' pt');
    if (s.NewFinds.length) line('図鑑の新発見 ×' + s.NewFinds.length, '+' + s.NewFinds.length * PARAMS.NEW_FIND_PT + ' pt');
    line('合計', '+' + (r.pt + r.bonus) + ' pt（所持 ' + Save.Data.Pt.toLocaleString() + ' pt）');
    if (s.NewFinds.length) { const n = document.createElement('div'); n.className = 'newlist'; n.textContent = '新発見：' + s.NewFinds.join('、'); box.appendChild(n); }
    this.Show('result'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (r.cleared) ScreenFx.Confetti(); else if (!r.busted) ScreenFx.Confetti(20);
  },
  // ---- いたずら図鑑 ----
  OpenZukan(from) { this._zukanReturn = from; if (from === 'pause') this._zukanTab = this.StageIndex; Sfx.Click(); this.Show('zukan'); },
  CloseZukan() { Sfx.Click(); this.Show(this._zukanReturn); },
  RenderZukan() {
    const tabs = $('zTabs'); tabs.textContent = '';
    STAGES.forEach((st, i) => { const t = document.createElement('button'); t.className = 'tab'; t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', i === this._zukanTab ? 'true' : 'false'); t.textContent = (i + 1) + '. ' + st.name; t.addEventListener('click', () => { this._zukanTab = i; Sfx.Click(); this.RenderZukan(); }); tabs.appendChild(t); });
    const total = ZUKAN.filter(z => Save.Data.Found[z.key]).length;
    const st = STAGES[this._zukanTab], list = ZUKAN.filter(z => z.stage === st), found = list.filter(z => Save.Data.Found[z.key]).length;
    $('zProg').textContent = ''; const prog = $('zProg');
    prog.append('ぜんぶで '); const b1 = document.createElement('b'); b1.textContent = total + ' / ' + ZUKAN.length; prog.append(b1, ' 種類　このステージ '); const b2 = document.createElement('b'); b2.textContent = found + ' / ' + list.length; prog.append(b2);
    const grid = $('zGrid'); grid.textContent = '';
    const locked = !this.IsUnlocked(this._zukanTab);
    list.forEach(z => {
      const known = !!Save.Data.Found[z.key];
      const c = document.createElement(known ? 'button' : 'div'); c.className = 'panel zcard' + (known ? ' known' : ' unk');
      const h = document.createElement('h4'); h.textContent = known ? z.name : '？？？？';
      const t = document.createElement('span'); t.className = 't'; t.textContent = TYPE_LABELS[z.type];
      const p = document.createElement('div'); p.textContent = known ? z.points + '点　' + (Save.Data.Counts[z.key] || 0) + '回やった' : (locked ? 'ステージ未解放' : 'ヒント：' + z.tip);
      c.append(h, t, p); grid.appendChild(c);
      if (known) c.addEventListener('click', () => this.OpenZukanDetail(z));
      else c.addEventListener('click', () => { c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); });
    });
  },
  // ---- 図鑑の詳細（もう一度タップで一覧へ） ----
  OpenZukanDetail(z) {
    const set = MISCHIEF_LINE_SETS[z.key] || { cat: [], seen: [], found: [] };
    $('zdImg').src = Thumb.Get(z); $('zdImg').alt = z.name + 'をしている猫';
    $('zdType').textContent = TYPE_LABELS[z.type];
    $('zdStage').textContent = 'STAGE ' + (STAGES.indexOf(z.stage) + 1) + '　' + z.stage.name;
    $('zdName').textContent = z.name;
    $('zdCount').textContent = (Save.Data.Counts[z.key] || 0).toLocaleString();
    $('zdPts').textContent = z.points;
    $('zdTip').textContent = z.tip;
    const fill = (id, arr) => { const ul = $(id); ul.textContent = ''; arr.forEach(s => { const li = document.createElement('li'); li.textContent = '「' + s + '」'; ul.appendChild(li); }); };
    fill('zdCat', set.cat); fill('zdFound', set.found); fill('zdSeen', set.seen);
    const style = REPAIR_STYLES[REPAIR_STYLE_OF[z.key]];
    $('zdHow').textContent = z.type === 'paint' ? '足あとをぞうきんで拭き取る（トレイは時間がたつと補充される）' : (style ? style.how : '元の場所に戻す');
    for (const id of ['zTabs', 'zProg', 'zGrid']) $(id).classList.add('hidden');
    const d = $('zDetail'); d.classList.remove('hidden'); d.scrollTop = 0;
  },
  CloseZukanDetail() {
    $('zDetail').classList.add('hidden');
    for (const id of ['zTabs', 'zProg', 'zGrid']) $(id).classList.remove('hidden');
  },
  get ZukanDetailOpen() { return !$('zDetail').classList.contains('hidden'); },
  // ---- ショップ ----
  RenderShop() {
    const d = Save.Data, tabs = $('shTabs'); tabs.textContent = '';
    SHOP_SLOTS.forEach(sl => { const t = document.createElement('button'); t.className = 'tab'; t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', sl.id === this._shopSlot ? 'true' : 'false'); t.textContent = sl.name; t.addEventListener('click', () => { this._shopSlot = sl.id; this._shopSel = d.Equip[sl.id]; Sfx.Click(); this.RenderShop(); }); tabs.appendChild(t); });
    const grid = $('shGrid'); grid.textContent = '';
    SHOP_ITEMS.filter(it => it.slot === this._shopSlot).forEach(it => {
      const own = d.Owned.includes(it.id), eq = d.Equip[it.slot] === it.id;
      const b = document.createElement('button'); b.className = 'item' + (own ? ' own' : '') + (eq ? ' eq' : ''); b.setAttribute('aria-pressed', it.id === this._shopSel ? 'true' : 'false');
      if (it.fur) { const sw = document.createElement('span'); sw.className = 'sw'; sw.style.background = it.rainbow ? 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)' : HexCss(it.fur); b.appendChild(sw); }
      const n = document.createElement('span'); n.textContent = it.name;
      const pr = document.createElement('span'); pr.className = 'pr'; pr.textContent = own ? '所持' : it.price.toLocaleString() + ' pt';
      b.append(n, pr);
      if (eq) { const tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = '装備中'; b.appendChild(tg); }
      b.addEventListener('click', () => { this._shopSel = it.id; Sfx.Click(); this.RenderShop(); });
      grid.appendChild(b);
    });
    // 選択中アイテムを試着
    const sel = ITEM_BY_ID[this._shopSel] || ITEM_BY_ID[d.Equip[this._shopSlot]];
    MenuStage.Apply(Object.assign({}, d.Equip, { [sel.slot]: sel.id }));
    $('shName').textContent = sel.name; $('shDesc').textContent = sel.desc + (d.Owned.includes(sel.id) ? '' : '（試着中）');
    const act = $('shAction'), own = d.Owned.includes(sel.id), eq = d.Equip[sel.slot] === sel.id;
    act.disabled = false;
    if (eq) { act.textContent = '装備中'; act.disabled = true; }
    else if (own) act.textContent = '装備する';
    else if (d.Pt >= sel.price) act.textContent = sel.price.toLocaleString() + ' ptで買う';
    else { act.textContent = 'あと ' + (sel.price - d.Pt).toLocaleString() + ' pt'; act.disabled = true; }
    this.UpdatePt();
  },
  ShopAction() {
    const d = Save.Data, sel = ITEM_BY_ID[this._shopSel]; if (!sel) return;
    if (!d.Owned.includes(sel.id)) {
      if (d.Pt < sel.price) return;
      d.Pt -= sel.price; d.Owned.push(sel.id); Sfx.Buy();
      Popup('お買い上げ！', new THREE.Vector3(0, 2.2, 0), 'big');
    } else Sfx.Click();
    d.Equip[sel.slot] = sel.id; Save.Write(); this.RenderShop();
  },
};

// ===================== ボタン・キー =====================
$('btnPlay').addEventListener('click', () => { Sfx.Init(); Sfx.Click(); Ui.Show('select'); });
$('btnShop').addEventListener('click', () => { Sfx.Init(); Sfx.Click(); Ui.Show('shop'); });
$('btnZukan').addEventListener('click', () => { Sfx.Init(); Ui.OpenZukan('title'); });
$('selBack').addEventListener('click', () => { Sfx.Click(); Ui.Show('title'); });
$('menuBtn').addEventListener('click', () => Ui.Pause());
$('pResume').addEventListener('click', () => Ui.Resume());
$('pRetry').addEventListener('click', () => { Sfx.Click(); Ui.StartStage(Ui.StageIndex); });
$('pZukan').addEventListener('click', () => Ui.OpenZukan('pause'));
$('pSelect').addEventListener('click', () => { Sfx.Click(); Ui.Show('select'); });
$('pTitle').addEventListener('click', () => { Sfx.Click(); Ui.Show('title'); });
$('rRetry').addEventListener('click', () => { Sfx.Click(); Ui.StartStage(Ui.StageIndex); });
$('rSelect').addEventListener('click', () => { Sfx.Click(); Ui.Show('select'); });
$('rTitle').addEventListener('click', () => { Sfx.Click(); Ui.Show('title'); });
$('zBack').addEventListener('click', () => { if (Ui.ZukanDetailOpen) { Ui.CloseZukanDetail(); return; } Ui.CloseZukan(); });
$('zDetail').addEventListener('click', () => { Sfx.Click(); Ui.CloseZukanDetail(); });
$('shBack').addEventListener('click', () => { Sfx.Click(); Ui.Show('title'); });
$('shAction').addEventListener('click', () => Ui.ShopAction());
$('btnSettings').addEventListener('click', () => { Sfx.Init(); Ui.OpenSettings(); });
$('pSettings').addEventListener('click', () => Ui.OpenSettings());
$('setClose').addEventListener('click', () => Ui.CloseSettings());
$('volBgm').addEventListener('input', () => { Save.Data.Settings.Bgm = $('volBgm').value / 100; AudioMgr.ApplyVolumes(); Ui._ShowVolumes(); });
$('volSe').addEventListener('input', () => { Save.Data.Settings.Se = $('volSe').value / 100; AudioMgr.ApplyVolumes(); Ui._ShowVolumes(); });
$('volSe').addEventListener('change', () => AudioMgr.PlaySe('click')); // 試し聴き
for (const id of ['volBgm', 'volSe']) $(id).addEventListener('change', () => Save.Write());

addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    e.preventDefault();
    if (!$('fsHelp').classList.contains('hidden')) { $('fsHelp').classList.add('hidden'); return; }
    if (Ui.SettingsOpen) { Ui.CloseSettings(); return; }
    if (Ui.Screen === 'game') Ui.Pause(); else if (Ui.Screen === 'pause') Ui.Resume();
    else if (Ui.Screen === 'zukan') { if (Ui.ZukanDetailOpen) Ui.CloseZukanDetail(); else Ui.CloseZukan(); } else if (Ui.Screen === 'shop' || Ui.Screen === 'select') Ui.Show('title');
    return;
  }
  if (Ui.Screen !== 'game' || Ui.SettingsOpen) return;
  keys[e.code] = true;
  if (e.code === 'Space') { input.jumpPressed = true; e.preventDefault(); }
  if (ACTION_KEYS.includes(e.code)) { if (!e.repeat) input.actionPressed = true; input.actionHeld = true; e.preventDefault(); }
  if (CUTE_KEYS.includes(e.code) && !e.repeat) input.cutePressed = true;
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; if (ACTION_KEYS.includes(e.code)) input.actionHeld = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; input.actionHeld = false; Ui.Pause(); });

// タッチ操作
{
  const pad = $('joy'), knob = $('joyKnob');
  const MoveJoy = t => { const r = pad.getBoundingClientRect(); let dx = (t.clientX - r.left - r.width / 2) / (r.width / 2), dy = (t.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; };
  pad.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; joy.id = t.identifier; MoveJoy(t); }, { passive: false });
  pad.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === joy.id) MoveJoy(t); }, { passive: false });
  const EndJoy = e => { for (const t of e.changedTouches) if (t.identifier === joy.id) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; } };
  pad.addEventListener('touchend', EndJoy); pad.addEventListener('touchcancel', EndJoy);
  const Bind = (id, down, up) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); down(); }, { passive: false }); b.addEventListener('touchend', e => { e.preventDefault(); if (up) up(); }, { passive: false }); };
  Bind('tbJump', () => { input.jumpPressed = true; });
  Bind('tbAct', () => { input.actionPressed = true; input.actionHeld = true; }, () => { input.actionHeld = false; });
  Bind('tbCute', () => { input.cutePressed = true; });
}
// ショップ・タイトルで猫をドラッグして回す
{
  let dragging = false, lastX = 0;
  renderer.domElement.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; });
  addEventListener('pointermove', e => { if (!dragging) return; MenuStage._dragYaw += (e.clientX - lastX) * 0.01; lastX = e.clientX; });
  addEventListener('pointerup', () => { dragging = false; });
}

// ===================== HUD =====================
function UpdatePrompt(near, cat) {
  const el = $('prompt');
  if (!near || cat.IsCute) { el.style.display = 'none'; return; }
  const s = ToScreen(cat.Pos.clone().add(new THREE.Vector3(0, 1.3, 0)));
  el.style.display = 'block'; el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
  const label = {
    push: () => 'E：' + near.Name + 'を落とす', hold: () => 'E長押し：' + near.Name, mash: () => 'E連打：' + near.Name,
    paint: () => 'E：' + near.Name + '（踏む）', carry: () => 'E：' + near.Name.replace(/を隠す$/, '') + 'をくわえる',
    hide: () => cat.Carrying ? 'E：箱にしまう' : (cat.InBox ? 'E：箱から出る（中は見つからない）' : 'E：箱に入る'),
  }[near.Type]();
  $('promptText').textContent = label;
  $('promptBar').style.display = (near.Type === 'hold' || near.Type === 'mash') ? 'block' : 'none';
  $('promptFill').style.width = (near.Progress * 100) + '%';
}
function UpdateHud(s) {
  const sn = s.Score.toLocaleString(); if ($('scoreNum').textContent !== sn) $('scoreNum').textContent = sn;
  const combo = $('combo'), ct = s.Combo > 1 ? s.Combo + 'コンボ中！' : '';
  if (combo.textContent !== ct) { combo.textContent = ct; combo.classList.toggle('on', !!ct); }
  $('paintChip').classList.toggle('on', s.Cat.PaintTimer > 0 && s.Cat.PrintsLeft > 0);
  // 残り時間：数字＋円グラフ。少なくなると黄→赤
  const left = Math.max(0, s.TimeLeft), sec = String(Math.ceil(left)), tm = $('timer');
  if ($('time').textContent !== sec) $('time').textContent = sec;
  tm.style.setProperty('--p', (left / s.Stage.time).toFixed(3));
  tm.classList.toggle('mid', left <= s.Stage.time * 0.5 && left > 20); tm.classList.toggle('hurry', left <= 20);
  // 疑惑メーター
  const sus = s.Suspicion, sw = $('susWrap');
  $('susFill').style.width = sus + '%'; $('susFill').style.setProperty('--bw', (100 / Math.max(1, sus) * 100) + '%');
  $('susPct').textContent = Math.round(sus) + '%';
  sw.classList.toggle('warn', sus > 40 && sus <= 70); sw.classList.toggle('danger', sus > 70); sw.classList.toggle('irr', s.Irritated);
  $('susLabel').textContent = s.Irritated ? '疑惑メーター（イライラ中）' : '疑惑メーター';
  s.Watchers.forEach(w => w.UpdateBubble());
  // 猫のひとこと
  const cb = $('catBubble');
  if (s.CatBubble && !s.Cat.InBox) { const p = ToScreen(s.Cat.Pos.clone().add(new THREE.Vector3(0, 1.5, 0))); p.y -= 52; cb.style.display = 'block'; cb.style.left = p.x + 'px'; cb.style.top = p.y + 'px'; if (cb.textContent !== s.CatBubble.text) cb.textContent = s.CatBubble.text; }
  else cb.style.display = 'none';
  // 疑惑が高いと画面のふちが赤く脈打つ
  const v = $('vignette'), danger = Ui.Screen === 'game' ? Clamp((s.Suspicion - 45) / 55, 0, 1) : 0;
  v.style.opacity = danger.toFixed(2); v.classList.toggle('pulse', danger > 0.5);
}

// ===================== カメラとメインループ =====================
const camPos = new THREE.Vector3(0, 10, 12), camLook = new THREE.Vector3();
function Resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', Resize); Resize();
function FrameMenuCamera() {
  const W = innerWidth, H = innerHeight, narrow = W <= 700;
  if (narrow) camera.position.set(0, 2.6, 7.8); else camera.position.set(0, 2.1, 5.6);
  camera.lookAt(0, 0.75, 0);
  if (Ui.Screen === 'shop') { if (narrow) camera.setViewOffset(W, H, 0, H * 0.27, W, H); else camera.setViewOffset(W, H, W * 0.24, 0, W, H); }
  else camera.setViewOffset(W, H, 0, -H * 0.06, W, H);
}
let last = performance.now();
function Loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const s = Ui.Session, inGame = s && ['game', 'pause', 'result'].includes(Ui.Screen);
  const zukanOverGame = s && Ui.Screen === 'zukan' && Ui._zukanReturn === 'pause';
  if (inGame || zukanOverGame) {
    camera.clearViewOffset();
    if (Ui.Screen === 'game' || Ui.Screen === 'result') {
      ReadMove();
      const near = s.Update(dt, input); Fx.Update(dt);
      if (Ui.Screen === 'game' && s.State === 'play') UpdatePrompt(near, s.Cat); else $('prompt').style.display = 'none';
    }
    input.actionPressed = false; input.jumpPressed = false; input.cutePressed = false;
    // 広いステージは少し引き、手前の壁の外（何もない所）は映さない
    const c = s.Cat.Pos, st = s.Stage, portrait = Math.min(1.6, Math.sqrt(Math.max(1, innerHeight / innerWidth * 1.3)));
    const zoom = (s.State === 'over' ? 0.6 : 1) * Math.max(1, st.hz / 5.7) * portrait;
    const lz = Math.min(c.z, st.hz - 2.6), ly = s.State === 'over' ? c.y : 0;
    camPos.lerp(new THREE.Vector3(c.x * 0.85, ly + PARAMS.CAM_OFFSET_Y * zoom, lz + PARAMS.CAM_OFFSET_Z * zoom), Math.min(1, dt * PARAMS.CAM_LERP));
    camLook.lerp(new THREE.Vector3(c.x, ly + 0.4, lz), Math.min(1, dt * PARAMS.CAM_LERP * 1.5));
    camera.position.copy(camPos);
    if (s._shake > 0 && Ui.Screen === 'game') { s._shake -= dt; camera.position.x += Rand(-0.25, 0.25); camera.position.y += Rand(-0.25, 0.25); }
    camera.lookAt(camLook);
    if (!zukanOverGame) UpdateHud(s);
    renderer.render(gameScene, camera);
  } else if (Ui.Screen === 'shop') {
    MenuStage.Update(dt); FrameMenuCamera();
    renderer.render(menuScene, camera);
  } else {
    TitleBg.Ensure(); TitleBg.Update(dt);
    renderer.render(gameScene, camera);
  }
  requestAnimationFrame(Loop);
}

// ===================== 全画面 =====================
// PC・Android・iPad はブラウザの全画面機能を使う。iPhone の Safari は未対応なので「ホーム画面に追加」を案内する
const FullScreen = {
  get Element() { return document.fullscreenElement || document.webkitFullscreenElement || null; },
  get Active() { return !!this.Element || this.Standalone; },
  get Standalone() { return (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) || navigator.standalone === true; },
  get Supported() { const d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen) && document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false; },
  async Toggle() {
    if (this.Standalone) return; // ホーム画面から開いた時はすでに全画面
    try {
      if (this.Element) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (this.Supported) { const d = document.documentElement; await (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: 'hide' }); }
      else this.ShowHelp();
    } catch (e) { this.ShowHelp(true); }
  },
  ShowHelp(refused = false) {
    const ios = /iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && !this.Supported);
    $('fsHelpText').textContent = ios
      ? 'iPhoneのSafariはページを全画面にできません。画面下の共有ボタン（□に↑）から「ホーム画面に追加」を選び、ホーム画面のアイコンから開くと全画面で遊べます。'
      : (refused ? 'このページの中では全画面にできませんでした。ゲームのページを直接開く（GitHub Pagesなどで公開したURLを開く）と全画面にできます。' : 'このブラウザは全画面に対応していません。ブラウザのメニューの「ホーム画面に追加」から開くと全画面で遊べます。');
    $('fsHelp').classList.remove('hidden');
  },
  Refresh() {
    const on = this.Active; document.body.classList.toggle('is-fs', on);
    $('pFull').textContent = on ? '全画面をやめる' : '全画面にする';
    for (const id of ['fsTitle', 'fsHud']) $(id).setAttribute('aria-label', on ? '全画面をやめる' : '全画面');
    $('fsTitle').querySelector('span').textContent = on ? '全画面をやめる' : '全画面';
    if (this.Standalone) for (const id of ['fsTitle', 'fsHud', 'pFull']) $(id).classList.add('hidden'); // アプリとして開いている時はボタン不要
  },
};
for (const id of ['fsTitle', 'fsHud', 'pFull']) $(id).addEventListener('click', () => FullScreen.Toggle());
$('fsHelpClose').addEventListener('click', () => $('fsHelp').classList.add('hidden'));
document.addEventListener('fullscreenchange', () => { FullScreen.Refresh(); Resize(); });
document.addEventListener('webkitfullscreenchange', () => { FullScreen.Refresh(); Resize(); });
addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey) FullScreen.Toggle(); }); // F キーでも切り替え
$('soundHint').addEventListener('click', () => AudioMgr.Unlock());

// ===================== 起動 =====================
Save.Load();
// 開いてすぐBGMを流す（ブラウザに止められたら、最初の操作で流す＋ヒントを出す）
AudioMgr.OnBlockedChange = v => $('soundHint').classList.toggle('hidden', !v);
AudioMgr.Init();
FullScreen.Refresh();
MenuStage.Init();
Save.OnRemoteLoaded = () => { Ui.UpdatePt(); AudioMgr.ApplyVolumes(); TitleBg.ApplyLook(Save.Data.Equip); if (Ui.Screen === 'shop') Ui.RenderShop(); if (Ui.Screen === 'select') Ui.RenderSelect(); };
Ui.Show('title');
window.NekoDebug = Ui; // デバッグ用（コンソールから状態確認）
requestAnimationFrame(Loop);
Save.ConnectRemote();
