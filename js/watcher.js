'use strict';
// =====================================================================
// watcher.js : 見張り役（飼い主・店員・おばあちゃん・部長…）のAI
// =====================================================================

// 状態ごとの手持ちアイテム（スマホ・お茶・新聞・ゲーム機・お盆）
const IDLE_PROPS = {
  phone(p) { AddBox(p, 0.14, 0.24, 0.04, PALETTE.ink, 0, -0.86, 0.14); },
  tea(p) { AddCyl(p, 0.07, 0.06, 0.12, 0x5f8a4e, 0, -0.86, 0.14); },
  paper(p) { AddBox(p, 0.5, 0.36, 0.02, 0xf4f0e8, 0, -0.78, 0.2); },
  game(p) { AddBox(p, 0.26, 0.12, 0.04, 0x2a2a3a, 0, -0.86, 0.14); AddBox(p, 0.1, 0.07, 0.01, 0x7fe0a8, 0, -0.86, 0.165); },
  book(p) { AddBox(p, 0.3, 0.04, 0.22, 0x8a1f3d, 0, -0.84, 0.18); AddBox(p, 0.28, 0.03, 0.2, 0xfff6e6, 0, -0.82, 0.18); },
  flashlight(p) { AddCyl(p, 0.04, 0.04, 0.24, PALETTE.ink, 0, -0.86, 0.16).rotation.x = Math.PI / 2; Place(new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), MatGlow(0xfff1a0)), p, 0, -0.86, 0.285); },
  clipboard(p) { AddBox(p, 0.26, 0.34, 0.02, PALETTE.woodLight, 0, -0.8, 0.2); AddBox(p, 0.22, 0.26, 0.01, PALETTE.white, 0, -0.82, 0.215); AddBox(p, 0.1, 0.04, 0.02, 0x9aa3ad, 0, -0.64, 0.215); },
  mic(p) { AddCyl(p, 0.025, 0.02, 0.2, PALETTE.ink, 0, -0.86, 0.14); AddSphere(p, 0.05, 0x3a3a4a, 0, -0.74, 0.14); },
  tray(p) { AddCyl(p, 0.25, 0.25, 0.02, 0xb8c0c8, 0, -0.84, 0.15); AddCyl(p, 0.05, 0.04, 0.1, PALETTE.white, 0, -0.78, 0.15); },
};

// 片付け・修理の道具（手の位置が原点）
const REPAIR_TOOLS = {
  glue(g) { AddCyl(g, 0.04, 0.04, 0.2, 0xffffff, 0, 0, 0.05).rotation.x = Math.PI / 2; AddCyl(g, 0.041, 0.041, 0.06, PALETTE.blue, 0, 0, 0.02).rotation.x = Math.PI / 2; AddCone(g, 0.02, 0.06, 0xff9a1f, 0, 0, 0.18).rotation.x = Math.PI / 2; },
  cloth(g) { const c = AddBox(g, 0.24, 0.05, 0.2, 0xffd23f, 0, -0.04, 0.06); c.rotation.z = 0.2; },
  tissue(g) { AddBox(g, 0.2, 0.06, 0.16, PALETTE.white, 0, -0.04, 0.06); AddSphere(g, 0.05, PALETTE.white, 0, 0.0, 0.06, 1, 1.4, 0.5); },
  broom(g) { AddCyl(g, 0.025, 0.025, 1.3, PALETTE.woodLight, 0, -0.45, 0.1); const b = AddCone(g, 0.2, 0.35, 0xd9b45a, 0, -1.12, 0.1, 8); b.scale.z = 0.4; },
  needle(g) { AddCyl(g, 0.05, 0.05, 0.08, PALETTE.pink, 0, 0, 0.06); AddCyl(g, 0.004, 0.004, 0.16, 0xcccccc, 0, 0.1, 0.06); },
  tray(g) { AddCyl(g, 0.24, 0.24, 0.02, 0xb8c0c8, 0, 0.02, 0.15); },
  scissors(g) { for (const s of [-1, 1]) { const b = AddBox(g, 0.02, 0.02, 0.2, 0x9aa3ad, 0.02 * s, 0, 0.12); b.rotation.y = 0.2 * s; } AddTorus(g, 0.035, 0.012, PALETTE.red, 0, 0, 0.01); },
  brush(g) { AddCyl(g, 0.015, 0.015, 0.28, PALETTE.woodLight, 0, 0, 0.12).rotation.x = Math.PI / 2; AddCone(g, 0.03, 0.08, 0x3b1f2b, 0, 0, 0.29).rotation.x = Math.PI / 2; },
  tape(g) { AddTorus(g, 0.06, 0.025, 0x2a2a3a, 0, 0, 0.06); },
  none() {},
};

class Watcher {
  constructor(scene, cfg, waypoints) {
    this.Cfg = cfg; this._waypoints = waypoints;
    this.Root = NewGroup(scene);
    const r = NewGroup(this.Root); r.scale.setScalar(cfg.scale || 1); this._model = r;
    this._legs = [];
    for (const s of [-1, 1]) { const p = NewGroup(r, 0.22 * s, 0.95, 0); AddBox(p, 0.3, 0.95, 0.34, cfg.bottom, 0, -0.47, 0); AddBox(p, 0.32, 0.14, 0.46, cfg.shoes || PALETTE.ink, 0, -0.9, 0.06); this._legs.push(p); }
    if (cfg.skirt) { const sk = AddCone(r, 0.62, 0.8, cfg.skirt, 0, 0.85, 0, 16); sk.scale.z = 0.75; }
    AddBox(r, 0.85, 0.95, 0.5, cfg.top, 0, 1.42, 0);
    if (cfg.apron) { AddBox(r, 0.7, 0.85, 0.04, cfg.apron, 0, 1.2, 0.27); }
    if (cfg.tie) { AddBox(r, 0.1, 0.5, 0.03, cfg.tie, 0, 1.6, 0.27); }
    if (cfg.jacket) { for (const s of [-1, 1]) AddBox(r, 0.2, 0.95, 0.52, cfg.jacket, 0.33 * s, 1.42, 0); }
    this._arms = [];
    for (const s of [-1, 1]) { const p = NewGroup(r, 0.55 * s, 1.82, 0); AddBox(p, 0.22, 0.8, 0.22, cfg.jacket || cfg.top, 0, -0.38, 0); AddSphere(p, 0.13, cfg.skin, 0, -0.82, 0); this._arms.push(p); }
    this._prop = NewGroup(this._arms[1]); (IDLE_PROPS[cfg.prop || 'phone'])(this._prop);
    // 片付け・修理の道具（直し方に合わせて持ち替える）
    this._tools = {};
    for (const [name, build] of Object.entries(REPAIR_TOOLS)) { const g = NewGroup(this._arms[1], 0, -0.86, 0.1); build(g); g.visible = false; this._tools[name] = g; }
    this._head = NewGroup(r, 0, 2.3, 0);
    AddSphere(this._head, 0.4, cfg.skin, 0, 0, 0, 1, 1.05, 1);
    const hs = cfg.hairStyle || 'short';
    if (hs !== 'bald') AddSphere(this._head, 0.42, cfg.hair, 0, 0.14, -0.06, 1.02, 0.8, 1);
    if (hs === 'bun') AddSphere(this._head, 0.17, cfg.hair, 0, 0.42, -0.2);
    if (hs === 'long') AddBox(this._head, 0.8, 0.7, 0.2, cfg.hair, 0, -0.25, -0.28);
    if (hs === 'bald') { for (const s of [-1, 1]) AddSphere(this._head, 0.12, cfg.hair, 0.36 * s, 0.02, -0.08, 0.6, 1, 1.3); AddSphere(this._head, 0.06, 0xffffff, 0.15, 0.36, 0.15, 1, 0.4, 1); }
    if (hs === 'cap') { AddSphere(this._head, 0.42, cfg.hair, 0, 0.14, -0.06, 1.02, 0.8, 1); AddCyl(this._head, 0.3, 0.3, 0.04, cfg.hair, 0, 0.18, 0.3); }
    this._eyes = [];
    for (const s of [-1, 1]) { this._eyes.push(AddSphere(this._head, 0.07, PALETTE.ink, 0.15 * s, 0.02, 0.36)); AddBox(this._head, 0.14, 0.03, 0.02, PALETTE.ink, 0.15 * s, 0.14, 0.38); }
    if (cfg.glasses) for (const s of [-1, 1]) AddTorus(this._head, 0.1, 0.015, PALETTE.ink, 0.15 * s, 0.02, 0.4);
    if (cfg.mustache) AddBox(this._head, 0.26, 0.06, 0.04, cfg.hair, 0, -0.1, 0.4);
    this._mouth = AddBox(this._head, 0.16, 0.04, 0.02, PALETTE.ink, 0, -0.18, 0.39);
    // 視界コーン（床に描く扇形）
    this.ViewRange = cfg.view || 7.5; this.ViewHalf = cfg.half || 0.65;
    this._coneMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.35, depthWrite: false });
    this._cone = new THREE.Mesh(new THREE.CircleGeometry(this.ViewRange, 32, -Math.PI / 2 - this.ViewHalf, this.ViewHalf * 2), this._coneMat);
    this._cone.rotation.x = -Math.PI / 2; this._cone.position.y = 0.03; this.Root.add(this._cone);
    // 吹き出し
    this.BubbleEl = document.createElement('div'); this.BubbleEl.className = 'bubble'; fxLayer.appendChild(this.BubbleEl);
    this.EmoteEl = document.createElement('div'); this.EmoteEl.className = 'emote stroke'; fxLayer.appendChild(this.EmoteEl); // 頭の横の「！」「？」
    this.Pos = new THREE.Vector3();
  }
  Dispose() { this.BubbleEl.remove(); this.EmoteEl.remove(); }
  Reset(start) {
    this.Pos.set(start[0], 0, start[1]); this.Yaw = Math.PI; this.State = 'pause'; this._timer = 2; this._target = null; this._wp = -1;
    this._lookBase = this.Yaw; this._time = Math.random() * 5; this._walkPhase = 0; this.Mess = null; this.IsAlert = false; this.Bubble = null;
    this.SpeedMul = 1; this.IsIrritated = false; this._stuck = 0; this.RepairItem = null;
  }
  get Forward() { return new THREE.Vector3(Math.sin(this.Yaw), 0, Math.cos(this.Yaw)); }
  get IsBusy() { return ['investigate', 'look', 'angry', 'repairGo', 'repair'].includes(this.State); }
  Say(text, sec = 1.6, angry = false) { this.Bubble = { text, t: sec, angry }; }
  Line(key) { return WatcherLine(this.Cfg.name, key); } // 本人の口調のセリフ
  get HeadPos() { return this.Pos.clone().add(new THREE.Vector3(0, 2.6 * (this.Cfg.scale || 1), 0)); }
  CanSee(p) {
    if (this.State === 'phone' || this.State === 'melt') return false;
    const d = new THREE.Vector3(p.x - this.Pos.x, 0, p.z - this.Pos.z); const dist = d.length();
    if (dist > this.ViewRange) return false;
    if (dist < 0.8) return true;
    return d.normalize().dot(this.Forward) > Math.cos(this.ViewHalf);
  }
  StartRepair(item) { this.RepairItem = item; item.RepairBy = this; this._style = RepairStyleOf(item); this.State = 'repairGo'; this._timer = 9; this._stuck = 0; this.Say(RepairLine(this, item, 'go'), 1.4); }
  Melt() { if (this.State !== 'melt') this._prevState = this.State; this.State = 'melt'; this._timer = 1.6; }
  Claim(mess) { mess.Assigned = this; this.Mess = mess; if (this.State === 'phone') this.Say(this.Line('notice'), 1.4); this.State = 'investigate'; this._timer = 7; }
  _PickWaypoint() { let n; do { n = Math.floor(Math.random() * this._waypoints.length); } while (n === this._wp && this._waypoints.length > 1); this._wp = n; const w = this._waypoints[n]; this._target = new THREE.Vector3(w[0], 0, w[1]); this._stuck = 0; }
  _MoveTo(target, speed, dt, cols, bounds) {
    const d = new THREE.Vector3(target.x - this.Pos.x, 0, target.z - this.Pos.z); const dist = d.length();
    if (dist < 0.05) return dist;
    d.normalize(); this.Yaw = LerpAngle(this.Yaw, Math.atan2(d.x, d.z), Math.min(1, dt * 6));
    this.Pos.addScaledVector(d, Math.min(dist, speed * dt)); this._walkPhase += dt * speed * 3.2;
    this._PushOut(cols, bounds); return dist;
  }
  // 家具にめり込んだら外へ押し出す（簡易）
  _PushOut(cols, bounds) {
    const r = PARAMS.OWNER_RADIUS * (this.Cfg.scale || 1);
    for (const f of cols) {
      if (f.h < 0.3) continue;
      const hw = f.w / 2 + r, hd = f.d / 2 + r, dx = this.Pos.x - f.x, dz = this.Pos.z - f.z;
      if (Math.abs(dx) < hw && Math.abs(dz) < hd) { if (hw - Math.abs(dx) < hd - Math.abs(dz)) this.Pos.x = f.x + Math.sign(dx || 1) * hw; else this.Pos.z = f.z + Math.sign(dz || 1) * hd; }
    }
    this.Pos.x = Clamp(this.Pos.x, -bounds[0], bounds[0]); this.Pos.z = Clamp(this.Pos.z, -bounds[1], bounds[1]);
  }
  Update(dt, game) {
    this._time += dt; this._timer -= dt;
    const cols = game.Colliders, bounds = game.Bounds;
    let moving = false;
    switch (this.State) {
      case 'patrol': {
        if (!this._target) this._PickWaypoint();
        const before = this.Pos.clone();
        moving = this._MoveTo(this._target, this.Cfg.walk * this.SpeedMul, dt, cols, bounds) > 0.2;
        // 引っかかって進めない時は目的地を変える
        if (before.distanceTo(this.Pos) < this.Cfg.walk * dt * 0.3) this._stuck += dt; else this._stuck = 0;
        if (this._stuck > 1.2) { this._PickWaypoint(); break; }
        if (moving && Math.random() < PARAMS.TURN_CHANCE * dt) { this.State = 'turn'; this._timer = PARAMS.TURN_TIME; this._lookBase = this.Yaw + Math.PI; this.Say(this.Line('turn'), 0.9); break; }
        if (!moving) {
          this.State = Math.random() < (this.Cfg.phoneChance ?? 0.22) ? 'phone' : 'pause';
          this._timer = this.State === 'phone' ? Rand(2, 3.5) : Rand(1.5, 3); this._lookBase = this.Yaw;
          if (this.State === 'phone') this.Say(this.Line('idle'), 1.5);
        }
        break;
      }
      case 'pause':
        this.Yaw = this._lookBase + Math.sin(this._time * 1.8) * 1.1;
        if (this._timer <= 0) { this._PickWaypoint(); this.State = 'patrol'; }
        break;
      case 'phone':
        if (this._timer <= 0) { this._PickWaypoint(); this.State = 'patrol'; }
        break;
      case 'turn':
        this.Yaw = LerpAngle(this.Yaw, this._lookBase, Math.min(1, dt * 10));
        if (this._timer <= 0) this.State = 'patrol';
        break;
      case 'investigate': {
        const dist = this._MoveTo(this.Mess.Pos, this.Cfg.run * this.SpeedMul, dt, cols, bounds); moving = true;
        if (dist < 1.5 || this._timer <= 0) { this.State = 'look'; this._timer = 2.2; this._lookBase = this.Yaw; game.OnWatcherArrive(this, this.Mess); }
        break;
      }
      case 'look':
        this.Yaw = this._lookBase + Math.sin(this._time * 4) * 1.3;
        if (this._timer <= 0) { game.CleanMess(this, this.Mess); this.Mess = null; this._PickWaypoint(); this.State = 'patrol'; }
        break;
      case 'repairGo': {
        const it = this.RepairItem, before = this.Pos.clone();
        const dist = this._MoveTo(it.Home, this.Cfg.walk * PARAMS.REPAIR_WALK_MUL * this.SpeedMul, dt, cols, bounds); moving = true;
        if (before.distanceTo(this.Pos) < this.Cfg.walk * dt * 0.3) this._stuck += dt; else this._stuck = 0;
        if (dist < 1.3 || this._stuck > 1.5 || this._timer <= 0) {
          this.State = 'repair'; this._timer = PARAMS.REPAIR_TIME;
          this.Yaw = Math.atan2(it.Home.x - this.Pos.x, it.Home.z - this.Pos.z); game.OnRepairStart(this, it);
        }
        break;
      }
      case 'repair':
        game.OnRepairTick(this, this.RepairItem, 1 - Math.max(0, this._timer) / PARAMS.REPAIR_TIME, dt);
        if (this._timer <= 0) { game.OnRepairDone(this, this.RepairItem); this.RepairItem = null; this._PickWaypoint(); this.State = 'patrol'; }
        break;
      case 'melt':
        if (this._timer <= 0 && this.RepairItem) { this.State = 'repairGo'; this._timer = 9; break; } // メロメロが終わったら修理に戻る
        if (this._timer <= 0) { this.State = (this._prevState === 'investigate' || this._prevState === 'look') && this.Mess ? 'look' : 'pause'; this._timer = 1.5; this._lookBase = this.Yaw; }
        break;
      case 'angry':
        this.Yaw = LerpAngle(this.Yaw, Math.atan2(game.Cat.Pos.x - this.Pos.x, game.Cat.Pos.z - this.Pos.z), dt * 8);
        break;
    }
    if (this.Bubble) { this.Bubble.t -= dt; if (this.Bubble.t <= 0) this.Bubble = null; }
    this._Animate(moving);
  }
  _Animate(moving) {
    this.Root.position.copy(this.Pos); this.Root.rotation.y = this.Yaw;
    const s = moving ? Math.sin(this._walkPhase) * 0.6 : 0;
    this._legs[0].rotation.x = s; this._legs[1].rotation.x = -s;
    const idle = this.State === 'phone', angry = this.State === 'angry', fixing = this.State === 'repair', t = this._time;
    const [a0, a1] = this._arms; a0.rotation.z = 0; a1.rotation.z = 0; this._model.rotation.y = 0;
    a0.rotation.x = angry ? -2.6 + Math.sin(t * 20) * 0.3 : -s;
    a1.rotation.x = idle ? -1.3 : (angry ? -2.6 - Math.sin(t * 20) * 0.3 : s);
    this._head.rotation.x = idle ? 0.5 : 0; this._model.position.y = 0;
    // 道具：修理に向かう時から持つ
    const style = this._style, toolName = (fixing || this.State === 'repairGo') && style ? style.tool : 'none';
    for (const [n, g] of Object.entries(this._tools)) g.visible = n === toolName;
    if (fixing && style) {
      const low = this.RepairItem && this.RepairItem.Home.y < 0.3 && !style.stand; // 床の物はしゃがんで作業
      this._model.position.y = low ? -0.35 : 0; this._head.rotation.x = low ? 0.55 : 0.25;
      switch (style.motion) {
        case 'tap': a1.rotation.x = (low ? -1.0 : -1.4) + Math.sin(t * 16) * 0.45; a0.rotation.x = low ? -0.8 : -1.1; break;          // トントン・ペタペタ
        case 'sew': a1.rotation.x = -1.2 + Math.sin(t * 5) * 0.35; a0.rotation.x = -1.1; a0.rotation.z = 0.3; break;                    // 針を通す
        case 'wipe': a1.rotation.x = low ? -0.9 : -1.4; a1.rotation.z = Math.sin(t * 9) * 0.55; a0.rotation.x = -0.4; break;              // 拭く
        case 'sweep': a0.rotation.x = -0.5; a1.rotation.x = -0.35; this._model.rotation.y = Math.sin(t * 5) * 0.35; this._model.position.y = 0; break; // ほうきで掃く
        case 'type': a0.rotation.x = -1.35 + Math.sin(t * 24) * 0.12; a1.rotation.x = -1.35 + Math.sin(t * 24 + 2) * 0.12; this._head.rotation.x = 0.35; break; // カタカタ
        case 'pray': a0.rotation.x = -1.4; a1.rotation.x = -1.4; a0.rotation.z = -0.45; a1.rotation.z = 0.45; this._head.rotation.x = 0.5; break;            // 手を合わせる
        default: // reach：届ける・掛ける・拾う
          if (low) { a0.rotation.x = -1.1 + Math.sin(t * 6) * 0.2; a1.rotation.x = -1.1 - Math.sin(t * 6) * 0.2; }
          else { const up = style === REPAIR_STYLES.hang ? -2.7 : -1.5; a0.rotation.x = up + Math.sin(t * 4) * 0.15; a1.rotation.x = up - Math.sin(t * 4) * 0.15; }
      }
    }
    this._prop.visible = idle;
    const big = this.IsAlert || angry || this.State === 'look' || this.State === 'turn';
    this._eyes.forEach(e => e.scale.setScalar(big ? 1.7 : 1));
    this._mouth.scale.set(this.State === 'melt' ? 1.6 : 1, big ? 3 : 1, 1);
    this._coneMat.opacity = idle || this.State === 'melt' ? 0.08 : 0.35;
    this._coneMat.color.setHex(this.IsAlert || angry ? 0xff2d55 : (this.IsIrritated ? 0xff9a3c : 0xffd23f));
  }
  UpdateBubble() {
    // 頭の横のマーク：見つけた「！」・気づいた「？」・スマホ中「♪」・メロメロ「♡」
    const e = this.EmoteEl, st = this.State;
    const mark = st === 'angry' ? '!!' : this.IsAlert ? '!' : (st === 'investigate' || st === 'turn' || st === 'look') ? '?' : st === 'phone' ? '♪' : st === 'melt' ? '♡' : '';
    if (mark) {
      const p = ToScreen(this.HeadPos);
      e.style.display = 'block'; e.style.left = (p.x + 34) + 'px'; e.style.top = p.y + 'px';
      if (e.textContent !== mark) { e.textContent = mark; e.className = 'emote stroke e' + ({ '!!': 'alert', '!': 'alert', '?': 'q', '♪': 'note', '♡': 'love' })[mark]; }
    } else e.style.display = 'none';
    const b = this.BubbleEl;
    if (!this.Bubble) { b.style.display = 'none'; return; }
    const s = ToScreen(this.Pos.clone().add(new THREE.Vector3(0, 3.1 * (this.Cfg.scale || 1), 0)));
    b.style.display = 'block'; b.style.left = s.x + 'px'; b.style.top = s.y + 'px';
    b.textContent = this.Cfg.name + '「' + this.Bubble.text + '」'; b.classList.toggle('angry', this.Bubble.angry);
  }
}
