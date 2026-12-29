// The studio: one renderer, one camera, soft light, and a coloured backdrop.
// Levels put their models in and tell the camera what to frame. The camera
// always keeps the subject inside the part of the screen the panel leaves free.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOV = 28;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class Stage {
  constructor(canvas, tags) {
    this.canvas = canvas;
    this.tagLayer = tags;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; // See frame: every other picture is enough for shadows.
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;

    const s = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    s.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    s.environmentIntensity = 0.62;
    s.background = new THREE.Color('#e8e4d8');
    this.backdrop = new THREE.Color('#e8e4d8');

    const sun = this.sun = new THREE.DirectionalLight('#ffffff', 2.2);
    sun.position.set(-6, 13, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 36 });
    sun.shadow.radius = 5;
    sun.shadow.normalBias = 0.03;
    s.add(sun, sun.target);

    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: '#1b2a38', opacity: 0.17 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    s.add(this.floor);

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
    this.now = { at: new THREE.Vector3(), az: 0, el: 0.7, w: 9, h: 6, cx: 0, cy: 0 };
    this.goal = { at: new THREE.Vector3(), az: 0, el: 0.7, w: 9, h: 6 };
    this.orbit = { az: 0, el: 0, toAz: 0, toEl: 0 };
    this.zoom = 1; this.toZoom = 1;
    this.spin = 0;
    this.shake = 0;
    this.free = { x: 0, y: 0, w: 1, h: 1 };
    this.pickables = [];
    this.tags = [];
    this.bits = [];
    this.scenes = new Set();
    this.waiting = []; // pictures to make, one per frame
    this.time = 0;
    this.listenPointer();
    this.measure();
    addEventListener('resize', () => this.measure());
    this.last = performance.now();
    // One frame that goes wrong must not stop all frames after it.
    r.setAnimationLoop(at => { try { this.frame(at); } catch (e) { if (this.wrong !== e.message) { this.wrong = e.message; console.error(e); } } });
  }

  // ---- framing ----
  measure() {
    const W = this.W = innerWidth, H = this.H = innerHeight;
    this.renderer.setSize(W, H, false);
    this.camera.aspect = W / H;
    this.refit();
  }
  // Which part of the window is free of interface.
  refit() {
    const W = this.W, H = this.H, top = document.querySelector('header')?.offsetHeight || 0;
    const p = document.querySelector('.panel:not([hidden])')?.getBoundingClientRect();
    let f = { x: 0, y: top, w: W, h: H - top };
    if (p && p.width) {
      if (p.width > W * 0.75) f.h = Math.max(120, p.top - top);
      else if (p.left + p.right > W) f.w = p.left;
      else { f.x = p.right; f.w = W - p.right; }
    }
    this.free = f;
  }
  view(v, jump = false) {
    Object.assign(this.goal, { az: v.az ?? 0, el: v.el ?? 0.7, w: v.size[0], h: v.size[1] });
    this.goal.at.set(...(v.at || [0, 0, 0]));
    this.orbit.toAz = this.orbit.toEl = 0;
    if (jump || calm) { const { at, ...rest } = this.goal; Object.assign(this.now, rest); this.now.at.copy(at); this.orbit.az = this.orbit.el = 0; this.placed = false; }
  }
  color(hex, jump = false) { this.backdrop.set(hex); if (jump) this.scene.background.copy(this.backdrop); document.documentElement.style.setProperty('--backdrop', hex); }

  aim(dt) {
    const n = this.now, g = this.goal, k = 4.2, f = this.free;
    for (const key of ['az', 'el', 'w', 'h']) n[key] = damp(n[key], g[key], k, dt);
    n.at.lerp(g.at, 1 - Math.exp(-k * dt));
    this.zoom = damp(this.zoom, this.toZoom, 5, dt);
    const o = this.orbit;
    o.az = damp(o.az, o.toAz, 10, dt); o.el = damp(o.el, o.toEl, 10, dt);
    const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    if (!this.placed) { n.cx = cx; n.cy = cy; n.fw = f.w; n.fh = f.h; this.placed = true; }
    n.cx = damp(n.cx, cx, 7, dt); n.cy = damp(n.cy, cy, 7, dt);
    n.fw = damp(n.fw, f.w, 7, dt); n.fh = damp(n.fh, f.h, 7, dt);
    const ppu = Math.min(n.fw / n.w, n.fh / n.h) * this.zoom;
    const dist = this.H / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * ppu);
    const az = n.az + o.az + this.spin, el = THREE.MathUtils.clamp(n.el + o.el, 0.12, 1.45);
    const c = this.camera;
    c.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(n.at);
    if (this.shake > 0.002 && !calm) {
      c.position.x += (Math.random() - 0.5) * this.shake; c.position.y += (Math.random() - 0.5) * this.shake;
      this.shake *= Math.exp(-7 * dt);
    }
    c.lookAt(n.at);
    c.near = Math.max(0.05, dist * 0.05); c.far = dist + 120;
    c.setViewOffset(this.W, this.H, this.W / 2 - n.cx, this.H / 2 - n.cy, this.W, this.H);
  }

  // ---- loop ----
  // at: when the screen shows this picture. The time that has passed is measured with it, because it is steadier than the clock.
  frame(at) {
    // Never more than about 60 pictures per second, also on a screen that can show 120. That saves the battery.
    const t = at ?? performance.now(), gone = t - this.last; if (at && gone < 11) return; const lazy = !!at && this.lazy?.() && this.settled(); if (lazy && gone < 28) return; const dt = Math.max(0, Math.min(0.05, gone / 1000));
    if (!lazy) this.keepPace(gone);
    this.last = t;
    if (document.hidden) return;
    this.time += dt;
    this.scene.background.lerp(this.backdrop, 1 - Math.exp(-4 * dt));
    this.aim(dt);
    this.camera.updateMatrixWorld();
    this.each?.(dt);
    for (const s of this.scenes) s.tick(dt, this.time);
    this.tickBits(dt);
    if (this.waiting.length) this.takeStill(this.waiting.shift());
    this.odd = !this.odd; this.renderer.shadowMap.needsUpdate = this.odd || this.moving; this.moving = false; // Something new needs its shadow at once.
    this.renderer.render(this.scene, this.camera);
    this.placeTags();
  }
  // Nothing moves except what the scene itself does. Then fewer pictures are enough, when the player looks at something else.
  settled() {
    const n = this.now, g = this.goal, o = this.orbit, near = (a, b, e = 0.002) => Math.abs(a - b) < e;
    return !this.held && !this.bits.length && !this.waiting.length && near(n.w, g.w, 0.01) && near(n.h, g.h, 0.01) && near(n.el, g.el) && near(n.az, g.az) && n.at.distanceToSquared(g.at) < 1e-4 && near(o.az, o.toAz) && near(o.el, o.toEl) && near(n.cx, this.free.x + this.free.w / 2, 0.5) && near(n.cy, this.free.y + this.free.h / 2, 0.5) && near(this.zoom, this.toZoom);
  }

  // On a slow phone, draw fewer pixels rather than fewer frames.
  keepPace(ms) {
    if (ms > 200) return;
    this.slow = (this.slow ?? 16) * 0.97 + ms * 0.03; this.settle = (this.settle ?? 0) + 1;
    const ratio = this.renderer.getPixelRatio();
    if (this.settle > 120 && this.slow > 25 && ratio > 1) { this.renderer.setPixelRatio(Math.max(1, ratio - 0.35)); this.measure(); this.settle = 0; this.slow = 16; }
  }

  show(scene) { this.scenes.add(scene); this.scene.add(scene.root); this.floor.position.y = scene.floor ?? 0; this.floor.visible = !scene.noFloor; }
  drop(scene) {
    if (!scene) return;
    this.scenes.delete(scene); this.scene.remove(scene.root);
    // Free the memory on the graphics chip. Anything that is shared goes back up by itself when it is drawn again.
    scene.root.traverse(o => { if (o.geometry && !o.geometry.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) for (const t of Object.values(m || {})) if (t?.isTexture) t.dispose(); });
    scene.free?.();
    this.pickables = this.pickables.filter(p => p.scene !== scene);
    for (const tag of [...this.tags]) if (tag.scene === scene) this.untag(tag);
  }

  // A small still of a scene, for the parts shelf. It is drawn in a corner of the real canvas, right before
  // a normal frame covers it again, so it gets the same light and color and the canvas keeps its size.
  snapshot(make, color, w = 220, h = 160) { return new Promise(done => { this.waiting.push({ make, color, w, h, done }); }); }
  takeStill({ make, color, w, h, done }) {
    let scene; try { scene = make(); } catch (e) { console.warn('No picture:', e); return done(''); }
    const keep = { free: this.free, now: this.now, goal: this.goal, orbit: this.orbit, spin: this.spin, zoom: this.zoom, toZoom: this.toZoom, placed: this.placed, shake: this.shake, W: this.W, H: this.H };
    const others = [...this.scenes], bg = this.scene.background, floorY = this.floor.position.y, floorOn = this.floor.visible, r = this.renderer, k = r.getPixelRatio();
    others.forEach(s => this.scene.remove(s.root)); this.bits.forEach(b => { b.mesh.visible = false; });
    this.scene.add(scene.root); this.floor.position.y = scene.floor ?? 0; this.floor.visible = !scene.noFloor; this.scene.background = new THREE.Color(color);
    const v = scene.view, at = new THREE.Vector3(...(v.at || [0, 0, 0]));
    Object.assign(this, { W: w, H: h, free: { x: 0, y: 0, w, h }, goal: { az: v.az ?? 0, el: v.el ?? 0.7, w: v.size[0], h: v.size[1], at }, orbit: { az: 0, el: 0, toAz: 0, toEl: 0 }, spin: 0, zoom: 1, toZoom: 1, placed: false, shake: 0 });
    this.now = { ...this.goal, at: at.clone() };
    this.camera.aspect = w / h; this.aim(0); this.camera.updateMatrixWorld();
    this.quiet = true; for (let i = 0; i < 24; i++) scene.tick(0.05, i * 0.05); this.quiet = false;
    r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setScissorTest(true); r.shadowMap.needsUpdate = true; r.render(this.scene, this.camera); r.setScissorTest(false); r.setViewport(0, 0, keep.W, keep.H);
    const c = document.createElement('canvas'), W = Math.floor(w * k), H = Math.floor(h * k); c.width = W; c.height = H; c.getContext('2d').drawImage(this.canvas, 0, this.canvas.height - H, W, H, 0, 0, W, H);
    this.scene.remove(scene.root); others.forEach(s => this.scene.add(s.root)); this.bits.forEach(b => { b.mesh.visible = true; });
    this.scene.background = bg; this.floor.position.y = floorY; this.floor.visible = floorOn; Object.assign(this, keep); this.camera.aspect = this.W / this.H; this.aim(0); this.camera.updateMatrixWorld();
    this.drop(scene); done(c.toDataURL('image/jpeg', 0.86));
  }

  // ---- touch ----
  pick(object, scene, on) { this.pickables.push({ object, scene, ...on }); }
  hit(e) {
    const ray = this.ray ||= new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(e.clientX / this.W * 2 - 1, 1 - e.clientY / this.H * 2), this.camera);
    let best = null;
    for (const p of this.pickables) {
      const h = ray.intersectObject(p.object, true)[0];
      if (h && (!best || h.distance < best.distance)) best = { ...p, distance: h.distance, point: h.point };
    }
    return best;
  }
  // Where a finger points on a flat level, at height y.
  ground(e, y = 0) {
    const ray = this.ray ||= new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / this.W * 2 - 1, 1 - e.clientY / this.H * 2), this.camera);
    return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3());
  }
  listenPointer() {
    const c = this.canvas; let start = null; const fingers = new Map(); let spread = 0;
    const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.addEventListener('wheel', e => { e.preventDefault(); this.onZoom?.(clampStep(-e.deltaY * (e.deltaMode ? 16 : 1) / 260)); }, { passive: false });
    c.addEventListener('pointerdown', e => {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2 && this.onZoom) { spread = gap(); if (start) { start.moved = true; start.pinched = true; } try { c.setPointerCapture(e.pointerId); } catch { /* synthetic */ } }
      if (start) return;
      const h = this.hit(e);
      this.held = true; start = { id: e.pointerId, x: e.clientX, y: e.clientY, az: this.orbit.toAz, el: this.orbit.toEl, h, moved: false };
      try { c.setPointerCapture(e.pointerId); } catch { /* synthetic pointers */ }
      h?.down?.(h, e);
    });
    c.addEventListener('pointermove', e => {
      if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 2 && this.onZoom) { const g = gap(); this.onZoom(Math.log2(Math.max(20, g) / Math.max(20, spread))); spread = g; return; } }
      if (start?.pinched) return;
      if (!start) { if (e.pointerType === 'mouse') { const h = this.hit(e); c.style.cursor = h ? 'pointer' : 'grab'; if (h?.object !== this.over?.object) { this.over?.hover?.(false); h?.hover?.(true); this.over = h; } } return; }
      if (e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) > 9) start.moved = true;
      if (start.h?.move) { start.h.move(e); return; }
      if (start.moved && start.h?.drag) start.h.drag(dx / (Math.min(this.free.w / this.now.w, this.free.h / this.now.h)));
      else if (start.moved && !start.h?.down) {
        this.orbit.toAz = THREE.MathUtils.clamp(start.az - dx * 0.006, -0.9, 0.9);
        this.orbit.toEl = THREE.MathUtils.clamp(start.el + dy * 0.005, -0.45, 0.6);
      }
    });
    const end = e => {
      fingers.delete(e.pointerId);
      if (!start || e.pointerId !== start.id) return;
      const s = start; start = null; this.held = false;
      s.h?.up?.();
      if (!s.moved && e.type === 'pointerup') s.h?.tap?.(s.h);
    };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }

  // ---- words pinned to things ----
  tag(html, at, scene, cls = '') {
    const el = document.createElement('div'); el.className = 'tag ' + cls; el.innerHTML = html;
    this.tagLayer.append(el);
    const t = { el, at, scene }; this.tags.push(t); return t;
  }
  untag(t) { if (!t) return; t.el.remove(); this.tags = this.tags.filter(x => x !== t); }
  placeTags() {
    const v = this.tmp ||= new THREE.Vector3();
    for (const t of this.tags) {
      typeof t.at === 'function' ? t.at(v) : v.set(...t.at);
      v.project(this.camera);
      t.el.style.transform = `translate(${((v.x + 1) / 2 * this.W).toFixed(1)}px,${((1 - v.y) / 2 * this.H).toFixed(1)}px)`;
    }
  }
  screen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.camera); return [(v.x + 1) / 2 * this.W, (1 - v.y) / 2 * this.H]; }

  // ---- little bursts ----
  burst([x, y, z], color, n = 10, size = 0.09, speed = 3) {
    if (this.quiet) return;
    if (calm) n = Math.min(n, 4);
    const mesh = new THREE.InstancedMesh(Snap.ball ||= new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color }), n);
    mesh.frustumCulled = false;
    const p = Array.from({ length: n }, () => { const a = Math.random() * 6.28, u = Math.random(), v = speed * (0.4 + Math.random() * 0.6); return { x, y, z, vx: Math.cos(a) * v * Math.sqrt(1 - u * u), vy: v * (0.4 + u), vz: Math.sin(a) * v * Math.sqrt(1 - u * u) }; });
    this.scene.add(mesh); this.bits.push({ mesh, p, age: 0, life: 0.55, size });
  }
  tickBits(dt) {
    const m = this.mat4 ||= new THREE.Matrix4();
    for (const b of [...this.bits]) {
      b.age += dt; const k = 1 - b.age / b.life;
      if (k <= 0) { this.scene.remove(b.mesh); b.mesh.material.dispose(); b.mesh.dispose(); this.bits.splice(this.bits.indexOf(b), 1); continue; }
      b.p.forEach((q, i) => { q.vy -= 7 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; m.makeScale(b.size * k, b.size * k, b.size * k).setPosition(q.x, q.y, q.z); b.mesh.setMatrixAt(i, m); });
      b.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
const Snap = {}, clampStep = x => Math.max(-1, Math.min(1, x));
