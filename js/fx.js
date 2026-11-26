'use strict';
// =====================================================================
// fx.js : 演出（3Dパーティクル、画面フラッシュ、揺れ、紙吹雪、スタンプ）
// =====================================================================
const FX_PARAMS = {
  DEFAULT_LIFE: 0.8, DEFAULT_SIZE: 0.12, DEFAULT_GRAVITY: 6, DRAG: 1.5,
  MAX_PARTICLES: 400,     // これを超えたら古いものから消す
  CONFETTI_COUNT: 70, CONFETTI_MS: 3200, STAMP_MS: 2200,
};
const REDUCED_MOTION = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX_GEO = {
  puff: new THREE.SphereGeometry(1, 8, 6), star: new THREE.OctahedronGeometry(1), chunk: new THREE.BoxGeometry(1, 1, 1),
  drop: new THREE.ConeGeometry(0.6, 1.5, 6), ring: new THREE.RingGeometry(0.82, 1, 36), paper: new THREE.PlaneGeometry(1, 1.4),
};

// ===================== 3Dパーティクル =====================
const Fx = {
  _root: null, _list: [],
  SetRoot(root) { this.Clear(); this._root = root; },
  Clear() { for (const p of this._list) { if (p.m.parent) p.m.parent.remove(p.m); p.m.material.dispose(); } this._list = []; },
  _Add(m, p) {
    this._root.add(m); this._list.push(p);
    if (this._list.length > FX_PARAMS.MAX_PARTICLES) { const old = this._list.shift(); if (old.m.parent) old.m.parent.remove(old.m); old.m.material.dispose(); }
  },
  // o: { count, color(配列可), shape, size, speed:[min,max], up:[min,max], life, gravity, spread, y, grow, opacity, spin }
  Burst(pos, o = {}) {
    if (!this._root) return;
    const n = o.count || 8, colors = [].concat(o.color ?? 0xffffff), shape = o.shape || 'puff', life = o.life || FX_PARAMS.DEFAULT_LIFE;
    for (let i = 0; i < n; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: Pick(colors), transparent: true, opacity: o.opacity ?? 0.95, depthWrite: false, side: THREE.DoubleSide });
      const m = new THREE.Mesh(FX_GEO[shape], mat), s = (o.size || FX_PARAMS.DEFAULT_SIZE) * Rand(0.7, 1.3);
      m.scale.setScalar(s); m.rotation.set(Rand(0, 6), Rand(0, 6), Rand(0, 6));
      const sp = o.spread ?? 0.1;
      m.position.set(pos.x + Rand(-sp, sp), pos.y + (o.y || 0) + Rand(0, sp * 0.5), pos.z + Rand(-sp, sp));
      const a = Rand(0, Math.PI * 2), v = Rand(o.speed ? o.speed[0] : 1, o.speed ? o.speed[1] : 3);
      const vel = new THREE.Vector3(Math.cos(a) * v, Rand(o.up ? o.up[0] : 1, o.up ? o.up[1] : 3), Math.sin(a) * v);
      this._Add(m, { m, v: vel, life: life * Rand(0.8, 1.2), max: life, g: o.gravity ?? FX_PARAMS.DEFAULT_GRAVITY, s, grow: o.grow || 0, spin: Rand(-8, 8) * (o.spin ?? 1), base: o.opacity ?? 0.95 });
    }
  },
  // 床に広がる輪
  Ring(pos, color = 0xffffff, radius = 1.2, life = 0.45) {
    if (!this._root) return;
    const m = new THREE.Mesh(FX_GEO.ring, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(pos.x, pos.y + 0.04, pos.z); m.scale.setScalar(0.1);
    this._Add(m, { m, ring: true, radius, life, max: life, base: 0.85 });
  },
  Update(dt) {
    for (let i = this._list.length - 1; i >= 0; i--) {
      const p = this._list[i]; p.life -= dt; const k = Math.max(0, p.life / p.max);
      if (p.ring) { p.m.scale.setScalar(0.1 + (1 - k) * p.radius); p.m.material.opacity = k * p.base; }
      else {
        p.v.y -= p.g * dt; const drag = Math.max(0, 1 - FX_PARAMS.DRAG * dt); p.v.x *= drag; p.v.z *= drag;
        p.m.position.addScaledVector(p.v, dt);
        if (p.m.position.y < 0.03) { p.m.position.y = 0.03; p.v.y = 0; }
        p.m.rotation.x += p.spin * dt; p.m.rotation.y += p.spin * dt * 0.7;
        p.m.scale.setScalar(p.s * (1 + p.grow * (1 - k)));
        p.m.material.opacity = Math.min(1, k * 2) * p.base;
      }
      if (p.life <= 0) { if (p.m.parent) p.m.parent.remove(p.m); p.m.material.dispose(); this._list.splice(i, 1); }
    }
  },
  // ---- よく使う演出のプリセット ----
  Dust(pos, color = 0xeeeeee, n = 8) { this.Burst(pos, { count: n, color, size: 0.16, speed: [0.8, 2.2], up: [0.4, 1.6], gravity: 1, grow: 1.6, life: 0.8, opacity: 0.7, spread: 0.2 }); },
  Sparkle(pos, colors = [PALETTE.yellow, PALETTE.white], n = 10) { this.Burst(pos, { count: n, color: colors, shape: 'star', size: 0.08, speed: [1, 3], up: [2, 4.5], gravity: 5, life: 0.9 }); },
  Shards(pos, color, n = 10) { this.Burst(pos, { count: n, color: [color, PALETTE.white], shape: 'chunk', size: 0.07, speed: [1.5, 4], up: [2, 5], gravity: 12, life: 1.1 }); },
  Celebrate(pos) { this.Burst(pos, { count: 18, color: [PALETTE.pink, PALETTE.yellow, 0x5fd38d, 0x8fd3ff, PALETTE.white], shape: 'paper', size: 0.1, speed: [1, 3.5], up: [3, 6], gravity: 6, life: 1.4, spin: 1.5 }); this.Ring(pos, PALETTE.pink, 1.6); },
  Hearts(pos) { this.Burst(pos, { count: 8, color: [0xff4f8b, 0xff9ec0], shape: 'puff', size: 0.09, speed: [0.5, 1.5], up: [1.5, 3], gravity: -0.5, life: 1.2 }); },
  Sweat(pos) { this.Burst(pos, { count: 2, color: 0x8fd3ff, shape: 'drop', size: 0.06, speed: [0.8, 1.6], up: [1.5, 2.5], gravity: 9, life: 0.6, spin: 0.2 }); },
  Steam(pos) { this.Burst(pos, { count: 2, color: 0xffffff, size: 0.12, speed: [0.1, 0.4], up: [1, 1.8], gravity: -0.3, grow: 1.5, life: 1, opacity: 0.6 }); },
  Paint(pos, color) { this.Burst(pos, { count: 3, color, size: 0.06, speed: [0.3, 1], up: [0.5, 1.2], gravity: 8, life: 0.5 }); },
};

// ===================== 画面全体の演出（DOM） =====================
const ScreenFx = {
  Flash(color = '#ffffff', alpha = 0.45, ms = 240) {
    if (REDUCED_MOTION) return;
    const el = $('flash'); el.style.background = color;
    el.animate([{ opacity: alpha }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
  },
  Shake(ms = 420, px = 10) {
    if (REDUCED_MOTION) return;
    const k = [];
    for (let i = 0; i <= 8; i++) { const a = (1 - i / 8) * px; k.push({ transform: `translate(${Rand(-a, a)}px,${Rand(-a, a)}px)` }); }
    $('game').animate(k, { duration: ms, easing: 'linear' });
  },
  Bump(el, scale = 1.35) { if (!REDUCED_MOTION) el.animate([{ transform: `scale(${scale})` }, { transform: 'scale(1)' }], { duration: 280, easing: 'cubic-bezier(.3,1.6,.5,1)' }); },
  Confetti(n = FX_PARAMS.CONFETTI_COUNT) {
    if (REDUCED_MOTION) return;
    const colors = ['#ff4f8b', '#ffd23f', '#5fd38d', '#8fd3ff', '#ffffff', '#b48cff'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Rand(0, 100) + 'vw'; c.style.background = Pick(colors);
      c.style.setProperty('--dx', Rand(-120, 120) + 'px'); c.style.setProperty('--rot', Rand(360, 1080) + 'deg');
      c.style.animationDuration = Rand(1.8, 3) + 's'; c.style.animationDelay = Rand(0, 0.6) + 's';
      $('fxTop').appendChild(c); setTimeout(() => c.remove(), FX_PARAMS.CONFETTI_MS + 600);
    }
  },
  Stamp(text, cls = '') {
    const el = document.createElement('div'); el.className = 'stamp stroke ' + cls; el.textContent = text;
    $('fxTop').appendChild(el); setTimeout(() => el.remove(), FX_PARAMS.STAMP_MS);
  },
  ClearTop() { $('fxTop').textContent = ''; },
};
