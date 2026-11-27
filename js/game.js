'use strict';
// =====================================================================
// game.js : いたずら対象・ステージ構築・ゲーム進行
// =====================================================================

// ===================== いたずら対象 =====================
class Mischief {
  constructor(def, st, furnMap, root) {
    this.Def = def; this.Name = def.name; this.Type = def.type; this.Points = def.points || 0;
    this.HoldTime = def.hold || 2; this.Taps = def.taps || 10; this.Shout = def.shout || ''; this.ShardColor = def.color || 0xffffff;
    this.Key = def.type === 'hide' ? null : ZukanKey(st, def);
    this.DisplayName = def.group ? st.groups[def.group] : def.name;
    let x, y, z; this._fallDir = def.fall ? new THREE.Vector3(def.fall[0], 0, def.fall[1]) : null;
    if (def.on) {
      const f = furnMap[def.on]; x = f.x + def.dx; z = f.z + def.dz; y = f.h;
      if (!this._fallDir) { const nx = def.dx / (f.w / 2), nz = def.dz / (f.d / 2); this._fallDir = Math.abs(nx) > Math.abs(nz) ? new THREE.Vector3(Math.sign(nx), 0, 0) : new THREE.Vector3(0, 0, Math.sign(nz) || 1); }
    } else { x = def.x; y = def.y || 0; z = def.z; }
    this.Home = new THREE.Vector3(x, y, z); this._origin = this.Home.clone(); this._root = root;
    this.Mesh = MAKERS[def.make[0]](...def.make.slice(1)); root.add(this.Mesh);
    this.Mesh.traverse(o => { o.castShadow = o.receiveShadow = !!o.isMesh; });
    this._fx = null; this.Reset();
  }
  get Available() { return this.State === 'idle'; }
  Reset() {
    this.State = 'idle'; this.Progress = 0; this.RespawnTimer = 0; this.Home.copy(this._origin); this._shake = 0; this.RepairBy = null;
    const m = this.Mesh; m.position.copy(this.Home); m.rotation.set(0, 0, 0); m.visible = true; m.scale.setScalar(1);
    if (m.userData.a) m.userData.a.visible = true;
    if (m.userData.b) { m.userData.b.visible = false; m.userData.b.children.forEach(ch => { if (ch.userData.s0) ch.scale.copy(ch.userData.s0); }); }
    if (m.userData.tilt) m.userData.tilt.rotation.set(0, 0, 0);
    if (m.userData.lid) { m.userData.lid.visible = false; m.userData.open.visible = true; }
    if (this._fx) { this._root.remove(this._fx); this._fx = null; }
    this._vel = new THREE.Vector3();
  }
  Push(dir) { if (this._fallDir) dir = this._fallDir.clone().multiplyScalar(2).add(dir).normalize(); this.State = 'falling'; this._vel.set(dir.x * PARAMS.PUSH_SPEED, PARAMS.PUSH_UP, dir.z * PARAMS.PUSH_SPEED); }
  // 長押し・連打の完了：見た目を「やらかした後」にする
  Complete() {
    this.State = 'done'; const m = this.Mesh, fx = this.Def.fx || {};
    if (fx.swap || m.userData.b) { if (m.userData.a && fx.swap) m.userData.a.visible = false; if (m.userData.b) m.userData.b.visible = true; }
    if (fx.tilt) { const t = m.userData.tilt || m; t.rotation[m.userData.tiltAxis || 'z'] = m.userData.tiltAngle ?? fx.tilt; if (!m.userData.tilt) m.position.y = this.Home.y; }
    if (fx.scatter) this._Scatter(fx.scatter);
  }
  _Scatter(sc) {
    const g = NewGroup(this._root);
    for (let i = 0; i < sc.n; i++) {
      const a = Rand(0, Math.PI * 2), r = Rand(0.2, sc.r), x = this.Home.x + Math.cos(a) * r, z = this.Home.z + Math.sin(a) * r;
      let p;
      if (sc.shape === 'strip') { p = AddBox(g, 0.06, 0.02, Rand(0.25, 0.5), sc.c, x, 0.02, z); p.rotation.y = Rand(0, 3); }
      else if (sc.shape === 'coin') { p = AddCyl(g, 0.05, 0.05, 0.015, sc.c, x, 0.01, z, 10); }
      else p = AddSphere(g, 0.11, sc.c, x, 0.03, z, 1, 0.3, 0.9);
    }
    this._fx = g;
  }
  Shake() { this._shake = 0.15; }
  Update(dt, game) {
    const m = this.Mesh;
    if (this.State === 'falling') {
      this._vel.y -= PARAMS.GRAVITY * dt; m.position.addScaledVector(this._vel, dt);
      m.rotation.x += dt * 9; m.rotation.z += dt * 6;
      if (m.position.y <= 0 && this._vel.y < 0) { m.visible = false; this.State = 'done'; game.OnShatter(this); }
    } else if (this.State === 'carried') {
      m.position.copy(game.Cat.MouthPos); m.rotation.set(0, game.Cat.Yaw, Math.sin(performance.now() / 80) * 0.3);
    } else if (this.Type === 'hide') {
      const c = game.Cat, inside = c.InBox;
      if (inside) { this.Home.set(c.Pos.x, c.Pos.y, c.Pos.z); m.rotation.y = c.Yaw; }
      const bob = inside && c.IsMoving ? Math.abs(Math.sin(performance.now() / 70)) * 0.12 : 0;
      m.position.set(this.Home.x, this.Home.y + bob, this.Home.z);
      m.userData.open.visible = !inside; m.userData.lid.visible = inside; // 入ったらフタを閉じる
      if (inside && c.IsMoving) m.rotation.z = Math.sin(performance.now() / 90) * 0.06; else m.rotation.z = 0; // 歩くと左右にゆれる
    } else if (this.State === 'respawn') {
      this.RespawnTimer -= dt;
      if (this.RespawnTimer <= 0) {
        // 足あと用のトレイは補充されるだけ。それ以外は人が手で直しに来るまで壊れたまま
        if (this.Type === 'paint') { this.Reset(); Fx.Sparkle(this.Home.clone().add(new THREE.Vector3(0, 0.3, 0)), [PALETTE.white, PALETTE.yellow], 8); }
        else this.State = 'broken';
      }
    }
    if (this._shake > 0) { this._shake -= dt; m.position.x = this.Home.x + Rand(-0.04, 0.04); if (this._shake <= 0) m.position.x = this.Home.x; }
  }
  BeginRespawn() {
    this.State = 'respawn'; this.RespawnTimer = this.Type === 'paint' ? PARAMS.RESPAWN_TIME : PARAMS.RESPAWN_TIME - PARAMS.REPAIR_LEAD;
    if (this.Type === 'push' || this.Type === 'carry') this.Mesh.visible = false;
  }
}

// ===================== 床テクスチャ =====================
function MakeFloorTexture(fl, hx, hz) {
  const t = CanvasTex(256, 256, (g, w, h) => {
    switch (fl.kind) {
      case 'checker': for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? fl.c1 : fl.c2; g.fillRect(i * 32, j * 32, 32, 32); } break;
      case 'tatami':
        g.fillStyle = fl.c1; g.fillRect(0, 0, w, h); g.strokeStyle = fl.c2; g.lineWidth = 6;
        [[0, 0, 128, 256], [128, 0, 128, 128], [128, 128, 128, 128]].forEach(([x, y, ww, hh]) => g.strokeRect(x + 3, y + 3, ww - 6, hh - 6));
        g.strokeStyle = 'rgba(80,90,40,.18)'; g.lineWidth = 1; for (let i = 0; i < 256; i += 4) { g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } break;
      case 'carpet': g.fillStyle = fl.c1; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = Math.random() < 0.5 ? fl.c2 : 'rgba(255,255,255,.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } break;
      case 'marble':
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? fl.c1 : fl.c2; g.fillRect(i * 64, j * 64, 64, 64); }
        g.strokeStyle = 'rgba(160,150,170,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 10; k++) { g.beginPath(); g.moveTo(Math.random() * w, 0); g.bezierCurveTo(Math.random() * w, 80, Math.random() * w, 170, Math.random() * w, 256); g.stroke(); } break;
      default:
        for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? fl.c1 : fl.c2; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(80,40,10,.25)'; g.fillRect(0, i * 32, 256, 2); g.fillRect((i * 97) % 256, i * 32, 2, 32); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(hx / 2, hz / 2); return t;
}

// ===================== ステージ構築 =====================
function BuildStage(st) {
  const root = NewGroup(gameScene); const cols = []; const furnMap = {};
  gameScene.background = new THREE.Color(st.sky);
  // ステージごとに明るさを調整できる（light: { hemi, sun }）
  const light = Object.assign({ hemi: 0.8, sun: 0.7 }, st.light);
  root.add(new THREE.HemisphereLight(0xfff4e0, 0x8a6a50, light.hemi));
  const sun = new THREE.DirectionalLight(0xffffff, light.sun); sun.position.set(5, 12, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -st.hx - 3, right: st.hx + 3, top: st.hz + 3, bottom: -st.hz - 3, near: 1, far: 40 }); root.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(st.hx * 2 + 0.8, st.hz * 2 + 0.8), new THREE.MeshToonMaterial({ map: MakeFloorTexture(st.floor, st.hx, st.hz) }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  const W = st.hx * 2 + 1.0, D = st.hz * 2 + 1.0;
  AddBox(root, W, 3.4, 0.3, st.wall, 0, 1.7, -st.hz - 0.35);
  AddBox(root, 0.3, 3.4, D, st.wallSide, -st.hx - 0.35, 1.7, 0);
  AddBox(root, 0.3, 3.4, D, st.wallSide, st.hx + 0.35, 1.7, 0);
  AddBox(root, W, 0.25, 0.2, PALETTE.white, 0, 0.12, st.hz + 0.3);
  AddBox(root, W, 0.12, 0.06, PALETTE.white, 0, 0.06, -st.hz - 0.18);
  for (const f of st.furniture) { FURNITURE_BUILDERS[f.kind](root, f, cols, st); if (f.id) furnMap[f.id] = f; }
  const items = st.items.map(d => new Mischief(d, st, furnMap, root));
  return { root, cols, items };
}

// ===================== ゲーム進行 =====================
class GameSession {
  constructor(st) {
    this.Stage = st; this.Bounds = [st.hx, st.hz];
    const b = BuildStage(st); this.Root = b.root; this.Colliders = b.cols; this.Items = b.items;
    this.Box = this.Items.find(i => i.Type === 'hide');
    this.Cat = new CatController(this.Root, this.Colliders, this.Bounds);
    this.Watchers = st.watchers.map(cfg => new Watcher(this.Root, cfg, st.waypoints));
    this.Kinds = [...new Set(this.Items.filter(i => i.Key).map(i => i.Key))];
    this._shake = 0; this.OnEnd = null; this.CatBubble = null; Fx.SetRoot(this.Root); this.Reset();
  }
  Dispose() { Fx.Clear(); Fx._root = null; $('catBubble').style.display = 'none'; gameScene.remove(this.Root); this.Watchers.forEach(w => w.Dispose()); Disposable(this.Root); ClearPopups(); }
  Reset() {
    this.Cat.Reset(this.Stage.start); this.Cat.Aura.Clear();
    this.Watchers.forEach((w, i) => w.Reset(this.Stage.watchers[i].start));
    this.Items.forEach(i => i.Reset());
    (this.Messes || []).forEach(m => m.Group && this.Root.remove(m.Group)); this.Messes = [];
    (this._prints || []).forEach(p => this.Root.remove(p)); this._prints = [];
    this.Score = 0; this.Suspicion = 0; this.TimeLeft = this.Stage.time; this.Combo = 0; this.MaxCombo = 0; this._lastMischief = -99; this._clock = 0;
    this.Count = 0; this.CuteSaves = 0; this.CuteUses = 0; this.Irritated = false; this.RunFound = new Set(); this.NewFinds = [];
    this._recentPush = 0; this._lastTap = -99; this.State = 'play'; this._shake = 0; this.CatBubble = null; this._fxT = { hold: 0, sweat: 0, steam: 0 }; Fx.Clear();
    ClearPopups();
  }
  _Nearest() {
    const c = this.Cat;
    if (c.InBox) return this.Box;
    let best = null, bd = PARAMS.INTERACT_RANGE;
    for (const it of this.Items) {
      if (!it.Available) continue;
      if (c.Carrying && it.Type !== 'hide') continue;
      const d = Math.hypot(it.Home.x - c.Pos.x, it.Home.z - c.Pos.z);
      if (d < bd && Math.abs(it.Home.y - c.Pos.y) < PARAMS.INTERACT_HEIGHT_TOL) { bd = d; best = it; }
    }
    return best;
  }
  // 猫の頭の上に吹き出し
  CatSay(text, sec = 1.8) { this.CatBubble = { text, t: sec }; }
  _AddScore(item, bonusText = '') {
    this.Combo = this._clock - this._lastMischief < PARAMS.COMBO_WINDOW ? this.Combo + 1 : 1;
    this._lastMischief = this._clock; this.MaxCombo = Math.max(this.MaxCombo, this.Combo); this.Count++;
    let pts = Math.round(item.Points * (1 + (this.Combo - 1) * PARAMS.COMBO_STEP));
    const isNew = item.Key && !Save.Data.Found[item.Key];
    if (isNew) {
      Save.Data.Found[item.Key] = true; this.NewFinds.push(item.DisplayName); pts += PARAMS.NEW_BONUS;
      Fx.Sparkle(this.Cat.Pos.clone().add(new THREE.Vector3(0, 1, 0)), [PALETTE.gold, PALETTE.white], 14); Fx.Ring(this.Cat.Pos, PALETTE.gold, 1.3);
    }
    const catLine = MischiefLine(item, 'cat'); if (catLine) this.CatSay(catLine);
    if (item.Key) { this.RunFound.add(item.Key); Save.Data.Counts[item.Key] = (Save.Data.Counts[item.Key] || 0) + 1; } // 図鑑の「やった回数」
    this.Score += pts; Sfx.Point(); ScreenFx.Bump($('scoreCard'), 1.15);
    Popup('+' + pts + (this.Combo > 1 ? '  ' + this.Combo + 'コンボ！' : '') + (isNew ? '  図鑑NEW!' : '') + bonusText, this.Cat.Pos.clone().add(new THREE.Vector3(0, 2.8, 0)), this.Combo >= 3 ? 'combo' : '');
  }
  // 物音：近くの手の空いた見張り役が駆けつける
  _Noise(item, pos, group) { this.Messes.push({ Item: item, Pos: pos.clone(), Group: group, Cleaned: false, Assigned: null }); }
  _AssignMesses() {
    for (const m of this.Messes) {
      if (m.Cleaned || m.Assigned) continue;
      let best = null, bd = Infinity;
      for (const w of this.Watchers) { if (w.IsBusy || w.State === 'melt') continue; const d = w.Pos.distanceTo(m.Pos); if (d < bd) { bd = d; best = w; } }
      if (best) best.Claim(m);
    }
  }
  OnShatter(item) {
    const g = NewGroup(this.Root); const p = item.Mesh.position.clone(); p.y = 0;
    for (let i = 0; i < PARAMS.SHARD_COUNT; i++) { const s = AddBox(g, Rand(0.05, 0.14), 0.03, Rand(0.05, 0.14), i % 3 ? item.ShardColor : 0xffffff, p.x, 0.02, p.z); s.userData.v = new THREE.Vector3(Rand(-3, 3), Rand(2, 5), Rand(-3, 3)); s.rotation.y = Rand(0, 6); }
    g.userData.shards = true; Sfx.Crash(); this._shake = 0.35;
    Fx.Dust(p, 0xe8e0d8, 10); Fx.Shards(p.clone().add(new THREE.Vector3(0, 0.2, 0)), item.ShardColor, 10); Fx.Ring(p, PALETTE.white, 1.4);
    ScreenFx.Flash('#ffffff', 0.3, 200);
    Popup(item.Shout, p.clone().add(new THREE.Vector3(0, 1.2, 0)), 'big');
    this._Noise(item, p, g);
  }
  OnWatcherArrive(w, mess) {
    const c = this.Cat, dist = Math.hypot(c.Pos.x - mess.Pos.x, c.Pos.z - mess.Pos.z);
    if (c.InBox) {
      if (dist < PARAMS.NEAR_MESS_DIST * 0.5) { this.Suspicion += PARAMS.SUS_NEAR_MESS * 0.5; w.Say(w.Line('boxNear'), 2, true); } else w.Say(MischiefLine(mess.Item, 'found') || w.Line('innocent'), 2);
      return;
    }
    if (dist < PARAMS.NEAR_MESS_DIST || w.CanSee(c.Pos)) { this.Suspicion += PARAMS.SUS_NEAR_MESS; w.Say(w.Line('suspect'), 2, true); Sfx.Alert(); Fx.Sweat(c.Pos.clone().add(new THREE.Vector3(0, 1, 0))); }
    else w.Say(Math.random() < 0.75 ? (MischiefLine(mess.Item, 'found') || w.Line('innocent')) : w.Line('innocent'), 2);
  }
  CleanMess(w, mess) { if (!mess) return; mess.Cleaned = true; if (mess.Group) this.Root.remove(mess.Group); mess.Item.BeginRespawn(); w.Say(w.Line('clean'), 1.2); Fx.Dust(mess.Pos, 0xffffff, 6); }
  // 壊れたままの物を、手の空いている一番近い人に直してもらう
  _AssignRepairs() {
    for (const it of this.Items) {
      if (it.State !== 'broken' || it.RepairBy) continue;
      let best = null, bd = Infinity;
      for (const w of this.Watchers) { if (!['patrol', 'pause', 'turn'].includes(w.State) || w.RepairItem) continue; const d = w.Pos.distanceTo(it.Home); if (d < bd) { bd = d; best = w; } }
      if (best) best.StartRepair(it);
    }
  }
  OnRepairStart(w, it) {
    it.State = 'repairing'; it._repairFx = 0;
    if (it.Type === 'push' || it.Type === 'carry') { const m = it.Mesh; m.visible = true; m.position.copy(it.Home); m.rotation.set(0, 0, 0); m.scale.setScalar(0.01); }
    w.Say(RepairLine(w, it, 'doing'), 1.6);
    if (RepairStyleOf(it) === REPAIR_STYLES.pray && w.Pos.distanceTo(this.Cat.Pos) < 9) Sfx.Ding();
  }
  // 作業中：少しずつ形が戻る＋トントン
  OnRepairTick(w, it, k, dt) {
    if (it.Type === 'push' || it.Type === 'carry') { it.Mesh.scale.setScalar(Math.max(0.01, k)); it.Mesh.rotation.y = Math.sin(k * 20) * 0.15; }
    else if (it.Mesh.userData.tilt) { const t = it.Mesh.userData.tilt; t.rotation[it.Mesh.userData.tiltAxis || 'z'] *= 0.96; } // 傾いた物は少しずつまっすぐに
    // 拭く・掃く・拾う系は、散らかった物が作業に合わせて少しずつ消えていく
    if (CLEANUP_STYLES.includes(RepairStyleOf(it))) {
      const s = Math.max(0.05, 1 - k);
      const shrink = ch => { if (!ch.userData.s0) ch.userData.s0 = ch.scale.clone(); ch.scale.copy(ch.userData.s0).multiplyScalar(s); };
      if (it.Mesh.userData.b) it.Mesh.userData.b.children.forEach(shrink);
      if (it._fx) it._fx.children.forEach(shrink);
    }
    it._repairFx -= dt;
    if (it._repairFx <= 0) {
      it._repairFx = PARAMS.REPAIR_FX_INTERVAL;
      Fx.Burst(it.Home.clone().add(new THREE.Vector3(0, 0.3, 0)), { count: 3, color: [PALETTE.white, PALETTE.yellow], shape: 'star', size: 0.06, speed: [0.8, 1.8], up: [1.5, 3], life: 0.5 });
      const style = RepairStyleOf(it);
      if (Math.random() < 0.55) Popup(Pick(style.sounds), it.Home.clone().add(new THREE.Vector3(Rand(-0.3, 0.3), 1.0, 0)));
      if (w.Pos.distanceTo(this.Cat.Pos) < 9) { const snd = REPAIR_SFX[style.motion] || REPAIR_SFX.reach; snd(); }
    }
  }
  OnRepairDone(w, it) {
    it.Reset(); Fx.Sparkle(it.Home.clone().add(new THREE.Vector3(0, 0.4, 0)), [PALETTE.white, PALETTE.yellow, 0x8fd3ff], 12); Fx.Ring(it.Home, PALETTE.white, 1.0);
    Popup('なおった！', it.Home.clone().add(new THREE.Vector3(0, 1.3, 0)));
    w.Say(RepairLine(w, it, 'done'), 1.4);
  }
  _SeenBy() { return this.Watchers.filter(w => w.CanSee(this.Cat.Pos)); }
  // Eキーを押した瞬間
  _OnAction(near) {
    const c = this.Cat;
    switch (near.Type) {
      case 'push': {
        const dir = new THREE.Vector3(near.Home.x - c.Pos.x, 0, near.Home.z - c.Pos.z); if (dir.lengthSq() < 1e-4) dir.copy(c.Forward); dir.normalize();
        near.Push(dir); c.Swipe(); this._AddScore(near); this._recentPush = 0.4;
        Fx.Sparkle(near.Home.clone().add(new THREE.Vector3(0, 0.3, 0)), [PALETTE.yellow, PALETTE.white], 6);
        const seen = this._SeenBy(); if (seen.length) { this.Suspicion += PARAMS.SUS_SEEN_PUSH; seen[0].Say(MischiefLine(near, 'seen') || seen[0].Line('seenPush'), 1.5, true); Sfx.Alert(); }
        break;
      }
      case 'mash': {
        near.Progress += 1 / near.Taps; near.Shake(); c.Swipe(); this._lastTap = this._clock; this._mashItem = near; Sfx.Tap();
        Fx.Ring(near.Home, PALETTE.yellow, 0.8, 0.3); Fx.Dust(near.Home.clone().add(new THREE.Vector3(0, 0.3, 0)), PALETTE.white, 3);
        if (Math.random() < 0.5) Popup(near.Def.tapText || 'ポコ', near.Home.clone().add(new THREE.Vector3(Rand(-0.4, 0.4), 1.0, 0)));
        if (near.Progress >= 1) { near.Complete(); this._AddScore(near); Popup(near.Shout, near.Home.clone().add(new THREE.Vector3(0, 1.4, 0)), 'big'); this._Noise(near, near.Home, null); this._shake = 0.25; Sfx.Ding(); Fx.Celebrate(near.Home.clone().add(new THREE.Vector3(0, 0.4, 0))); ScreenFx.Flash('#ffd23f', 0.22); }
        break;
      }
      case 'paint':
        c.PaintTimer = PARAMS.PAINT_TIME; c.PaintColor = near.Def.paint; c.PrintsLeft = PARAMS.PRINT_MAX; c.PaintItem = near;
        Fx.Burst(near.Home, { count: 10, color: near.Def.paint, size: 0.07, speed: [1, 2.5], up: [1.5, 3], gravity: 9, life: 0.7 });
        near.State = 'respawn'; near.RespawnTimer = PARAMS.RESPAWN_TIME; this._AddScore(near, '  歩き回れ！');
        break;
      case 'carry':
        c.Carrying = near; near.State = 'carried'; Sfx.Tone(500, 900, 0.1, 'triangle'); Fx.Sparkle(c.MouthPos, [PALETTE.yellow], 6);
        Popup('くわえた！箱へ運べ', c.Pos.clone().add(new THREE.Vector3(0, 1.4, 0)));
        break;
      case 'hide':
        if (c.Carrying) { const it = c.Carrying; c.Carrying = null; it.BeginRespawn(); this._AddScore(it); Popup(it.Shout, near.Home.clone().add(new THREE.Vector3(0, 1.3, 0)), 'big'); Fx.Celebrate(near.Home.clone().add(new THREE.Vector3(0, 0.6, 0))); }
        else if (c.InBox) { c.InBox = false; Popup('ぬるっ', c.Pos.clone().add(new THREE.Vector3(0, 1.2, 0))); Fx.Dust(c.Pos, 0xc8955a, 8); }
        else { c.InBox = true; Fx.Dust(near.Home, 0xc8955a, 10); c.Pos.set(near.Home.x, near.Home.y, near.Home.z); Popup('すぽっ', c.Pos.clone().add(new THREE.Vector3(0, 1.2, 0))); Sfx.Tone(800, 300, 0.15, 'sine'); }
        break;
    }
  }
  Update(dt, input) {
    this._clock += dt;
    const c = this.Cat, playing = this.State === 'play';
    let near = null;
    if (playing) {
      this.TimeLeft -= dt;
      if (!this.Irritated && this.TimeLeft < PARAMS.IRRITATE_TIME) {
        this.Irritated = true; this.Watchers.forEach(w => { w.IsIrritated = true; w.SpeedMul = PARAMS.IRRITATE_SPEED; });
        this.Watchers.forEach(w => w.Say(w.Line('irritated'), 2.2, true)); Popup('見張りイライラモード！', c.Pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 'big');
        ScreenFx.Flash('#ff2d55', 0.3, 400); ScreenFx.Shake(300, 6);
      }
      near = this._Nearest();
      c.IsHolding = !!(near && near.Type === 'hold' && input.actionHeld && !c.IsCute);
      if (near && near.Type !== 'hold' && input.actionPressed && !c.IsCute) this._OnAction(near);
      if (c.IsHolding) {
        near.Progress += dt / near.HoldTime;
        this._fxT.hold -= dt; if (this._fxT.hold <= 0) { this._fxT.hold = 0.12; Fx.Burst(near.Home.clone().add(new THREE.Vector3(0, 0.4, 0)), { count: 2, color: [PALETTE.yellow, PALETTE.white], shape: 'star', size: 0.06, speed: [0.8, 2], up: [1.5, 3], life: 0.5 }); }
        if (near.Progress >= 1) { near.Complete(); this._AddScore(near); Popup(near.Shout, near.Home.clone().add(new THREE.Vector3(0, 1.3, 0)), 'big'); this._Noise(near, near.Home, null); this._shake = 0.2; c.IsHolding = false; Fx.Celebrate(near.Home.clone().add(new THREE.Vector3(0, 0.4, 0))); ScreenFx.Flash('#ffd23f', 0.22); }
      }
      if (input.cutePressed && c.CuteCooldown <= 0 && !c.InBox) {
        c.StartCute(); Popup('ごろにゃ〜ん', c.Pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 'heart'); Fx.Hearts(c.Pos.clone().add(new THREE.Vector3(0, 0.8, 0)));
        const near2 = this.Watchers.filter(w => w.Pos.distanceTo(c.Pos) < w.ViewRange && w.State !== 'phone' && w.State !== 'angry');
        if (near2.length) {
          const reduce = Math.max(PARAMS.CUTE_MIN, PARAMS.CUTE_REDUCE - this.CuteUses * PARAMS.CUTE_FATIGUE);
          this.CuteUses++; this.Suspicion = Math.max(0, this.Suspicion - reduce); this.CuteSaves++;
          near2.forEach(w => { w.Melt(); w.Say(w.Line(reduce <= PARAMS.CUTE_MIN ? 'meltTired' : 'melt'), 1.6); Fx.Hearts(w.HeadPos); for (let i = 0; i < 3; i++) setTimeout(() => Popup('♡', w.Pos.clone().add(new THREE.Vector3(Rand(-0.6, 0.6), 2.9, 0)), 'heart'), i * 180); });
        }
      }
      // 足あとスタンプ
      if (c.StepPrint(dt, this.Root)) { this.Score += PARAMS.PRINT_POINTS; Fx.Paint(c.Pos, c.PaintColor); this._prints.push(this.Root.children[this.Root.children.length - 1]); if (c.PrintsLeft % 3 === 0) Popup('ペタ +' + PARAMS.PRINT_POINTS, c.Pos.clone().add(new THREE.Vector3(0, 1.2, 0))); }
      // 視界チェック
      this._recentPush = Math.max(0, this._recentPush - dt);
      const mashing = this._clock - this._lastTap < PARAMS.MASH_SEEN_WINDOW;
      const painting = c.PaintTimer > 0 && c.IsMoving;
      const doing = c.IsHolding || mashing || this._recentPush > 0;
      const suspicious = c.Carrying || painting;
      let rate = 0;
      for (const w of this.Watchers) {
        const sees = w.CanSee(c.Pos);
        const boxMove = sees && c.InBox && c.IsMoving;
        const visible = sees && !c.InBox;
        w.IsAlert = (visible && (doing || suspicious)) || boxMove;
        if (visible && (c.IsHolding || mashing)) { rate = Math.max(rate, PARAMS.SUS_SEEN_HOLD); if (!w.Bubble) w.Say(MischiefLine(c.IsHolding ? near : this._mashItem, 'seen') || w.Line('seen'), 1.2); }
        else if (visible && suspicious) { rate = Math.max(rate, PARAMS.SUS_SEEN_CARRY); if (!w.Bubble) w.Say(c.Carrying ? (MischiefLine(c.Carrying, 'seen') || w.Line('carry')) : (MischiefLine(c.PaintItem, 'seen') || w.Line('paint')), 1.2); }
        else if (boxMove) { rate = Math.max(rate, PARAMS.SUS_BOX_MOVE); if (!w.Bubble) w.Say(w.Line('box'), 1.2); }
      }
      // 見られている間は猫が冷や汗、イライラ中は見張りから湯気
      this._fxT.sweat -= dt; if (rate > 0 && this._fxT.sweat <= 0) { this._fxT.sweat = 0.25; Fx.Sweat(c.Pos.clone().add(new THREE.Vector3(0, 1.0, 0))); }
      this._fxT.steam -= dt; if (this.Irritated && this._fxT.steam <= 0) { this._fxT.steam = 0.6; this.Watchers.forEach(w => Fx.Steam(w.HeadPos.add(new THREE.Vector3(0, 0.4, 0)))); }
      if (rate > 0) this.Suspicion += rate * dt; else this.Suspicion -= PARAMS.SUS_DECAY * (c.InBox ? PARAMS.BOX_DECAY_MUL : 1) * dt;
      this.Suspicion = Clamp(this.Suspicion, 0, 100);
      if (this.Combo > 0 && this._clock - this._lastMischief > PARAMS.COMBO_WINDOW) this.Combo = 0;
      this._AssignMesses(); this._AssignRepairs();
      if (this.Suspicion >= 99.9) this.End(true); else if (this.TimeLeft <= 0) this.End(false);
    }
    c.Update(dt, playing ? input.move : new THREE.Vector3(), playing && input.jumpPressed);
    if (c.JustJumped) Fx.Dust(c.Pos, 0xffffff, 4);
    if (c.JustLanded) { Fx.Dust(c.Pos, 0xffffff, 6); Fx.Ring(c.Pos, 0xffffff, 0.7, 0.3); }
    if (this.CatBubble) { this.CatBubble.t -= dt; if (this.CatBubble.t <= 0) this.CatBubble = null; }
    this.Watchers.forEach(w => w.Update(dt, this));
    this.Items.forEach(i => i.Update(dt, this));
    (this.Root.userData.decorCats || []).forEach(m => m.Animate(dt, {}));
    for (const m of this.Messes) if (m.Group && m.Group.userData.shards) m.Group.children.forEach(s => { const v = s.userData.v; if (!v) return; v.y -= PARAMS.GRAVITY * dt; s.position.addScaledVector(v, dt); s.rotation.x += v.x * dt; if (s.position.y < 0.02) { s.position.y = 0.02; s.userData.v = null; } });
    return near;
  }
  // 終了処理：いたずらpt・ベスト・クリア判定を保存
  End(busted) {
    if (this.State !== 'play') return;
    this.State = 'over'; const c = this.Cat; c.IsHolding = false;
    if (busted) {
      c.InBox = false; const w = this._SeenBy()[0] || this.Watchers.reduce((a, b) => (a.Pos.distanceTo(c.Pos) < b.Pos.distanceTo(c.Pos) ? a : b));
      w.State = 'angry'; w.Say(w.Line('busted'), 9, true); Sfx.Alert(); this.CatBubble = null;
      ScreenFx.Flash('#ff2d55', 0.5, 600); ScreenFx.Shake(600, 14); ScreenFx.Stamp('見つかった！', 'bad');
      AudioMgr.PlayJingle('gameOver');   // 見つかった
    } else { AudioMgr.PlayJingle('gameClear'); ScreenFx.Stamp(this.Score >= this.Stage.clearScore ? '逃げ切った！' : 'タイムアップ！', 'good'); Fx.Celebrate(c.Pos.clone().add(new THREE.Vector3(0, 1, 0))); } // 最後まで耐えた
    const st = this.Stage, d = Save.Data;
    const cleared = !busted && this.Score >= st.clearScore;
    const firstClear = cleared && !d.Cleared[st.id];
    let pt = Math.floor(this.Score * PARAMS.PT_RATE);
    if (busted) pt = Math.floor(pt * PARAMS.BUSTED_PT_MUL);
    const bonus = (firstClear ? PARAMS.FIRST_CLEAR_BONUS : 0) + this.NewFinds.length * PARAMS.NEW_FIND_PT;
    const best = d.Best[st.id] || 0, isBest = this.Score > best;
    if (isBest) d.Best[st.id] = this.Score;
    if (cleared) d.Cleared[st.id] = true;
    d.Pt += pt + bonus; d.Plays++; Save.Write();
    const result = { busted, cleared, firstClear, pt, bonus, isBest, score: this.Score, best: Math.max(best, this.Score) };
    setTimeout(() => this.OnEnd && this.OnEnd(result), busted ? 1400 : 500);
  }
  RankName(score) { let n = RANK_NAMES[0]; PARAMS.RANK_RATES.forEach((r, i) => { if (score >= this.Stage.clearScore * r) n = RANK_NAMES[i]; }); return n; }
}
// 散らかった物が作業中に少しずつ消える直し方
const CLEANUP_STYLES = ['wipe', 'sweep', 'tidy', 'hairball', 'roll', 'count', 'eraser', 'fold', 'fluff'].map(k => REPAIR_STYLES[k]);
// 直し方の動きごとの小さな作業音
const REPAIR_SFX = {
  tap: () => Sfx.Tone(520, 380, 0.05, 'triangle', 0.03), sew: () => Sfx.Tone(1400, 1600, 0.03, 'sine', 0.015),
  wipe: () => Sfx.Tone(300, 220, 0.12, 'triangle', 0.015), sweep: () => Sfx.Tone(250, 180, 0.14, 'triangle', 0.015),
  type: () => Sfx.Tone(900, 700, 0.03, 'square', 0.015), pray: () => {}, reach: () => Sfx.Tone(400, 500, 0.06, 'sine', 0.02),
};
function RankNameFor(st, score) { let n = RANK_NAMES[0]; PARAMS.RANK_RATES.forEach((r, i) => { if (score >= st.clearScore * r) n = RANK_NAMES[i]; }); return n; }
