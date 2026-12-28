import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeOutBack = (t) => {
  const x = clamp(t);
  return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
};
const easeInOut = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let _glowTexture = null;
function glowTexture() {
  if (_glowTexture) return _glowTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,.72)');
  g.addColorStop(0.55, 'rgba(255,255,255,.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _glowTexture = new THREE.CanvasTexture(c);
  _glowTexture.colorSpace = THREE.SRGBColorSpace;
  return _glowTexture;
}

function glowSprite(color, size = 1.2, opacity = 0.8) {
  const mat = new THREE.SpriteMaterial({
    map: glowTexture(),
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.setScalar(size);
  return sprite;
}

function studioLights(scene, { key = 2.3, rim = 1.4, hemi = 1.1 } = {}) {
  scene.add(new THREE.HemisphereLight(0xdcfff5, 0x05231f, hemi));
  const keyLight = new THREE.DirectionalLight(0xfff3db, key);
  keyLight.position.set(-5, 9, 7);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x59dec2, rim);
  rimLight.position.set(6, 4, -6);
  scene.add(rimLight);
  const warm = new THREE.PointLight(0xf2b54b, 18, 22, 2);
  warm.position.set(4, 2.4, 4.5);
  scene.add(warm);
}

function setRaycastIndex(object, idx) {
  object.userData.idx = idx;
  object.traverse?.((child) => {
    if (child.isMesh) child.userData.idx = idx;
  });
  return object;
}

class BaseChart {
  constructor(canvas, host, opts = {}) {
    this.canvas = canvas;
    this.host = host;
    this.opts = opts;
    this.labelLayer = host.querySelector('.vizz-labels');
    this.tip = host.querySelector('.chart-tip');
    this.built = false;
    this.active = false;
    this.enteredAt = performance.now();
    this.w = 600;
    this.h = 450;
    this.labelEntries = [];
    this.pickMeshes = [];
    this.hover = -1;
    this.selected = opts.initial ?? 0;
    this.controls = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.reduced = reducedMotion();
    this.onSelect = opts.onSelect || null;
    this.onHoverCallback = opts.onHover || null;
    this._down = null;
    this._lastW = 0;
    this._lastH = 0;
    this.bleed = null;
  }

  _ready() {
    if (this.built) return;
    this.built = true;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
    this.scene.add(this.camera);
    studioLights(this.scene);
    this.build();
    this._bindPicking();
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.host);
    this.resize();
  }

  makeOrbit({ target = [0, 1, 0], position = [0, 4, 9], minPolar = 0.72, maxPolar = 1.42, minAz = -0.6, maxAz = 0.6, autoRotate = false, speed = 0.4 } = {}) {
    if (!this.camera) return null;
    this.camera.position.set(...position);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.set(...target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.52;
    this.controls.minPolarAngle = minPolar;
    this.controls.maxPolarAngle = maxPolar;
    this.controls.minAzimuthAngle = minAz;
    this.controls.maxAzimuthAngle = maxAz;
    this.controls.autoRotate = autoRotate && !this.reduced;
    this.controls.autoRotateSpeed = speed;
    this.controls.update();
    return this.controls;
  }

  addLabel(html, anchor, cls = '', { parent = null, offset = [0, 0] } = {}) {
    if (!this.labelLayer) return null;
    const el = document.createElement('div');
    el.className = `cl ${cls}`.trim();
    el.innerHTML = html;
    this.labelLayer.appendChild(el);
    const vec = anchor.isVector3 ? anchor.clone() : new THREE.Vector3(...anchor);
    const entry = { el, anchor: vec, offset, parent, cls };
    this.labelEntries.push(entry);
    return entry;
  }

  _projectLabels() {
    if (!this.labelLayer) return;
    for (const entry of this.labelEntries) {
      if (entry.hidden) {
        entry.el.style.display = 'none';
        continue;
      }
      entry.el.style.display = '';
      const v = entry.anchor.clone();
      if (entry.parent) {
        entry.parent.updateWorldMatrix(true, false);
        v.applyMatrix4(entry.parent.matrixWorld);
      }
      v.project(this.camera);
      const x = (v.x * 0.5 + 0.5) * this.w + entry.offset[0];
      const y = (-v.y * 0.5 + 0.5) * this.h + entry.offset[1];
      entry.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      entry.el.style.opacity = v.z > 1 || v.z < -1 ? '0' : '';
    }
  }

  _bindPicking() {
    if (!this.pickMeshes.length) return;
    this._raycaster = new THREE.Raycaster();
    this._pointerNDC = new THREE.Vector2();
    const canvas = this.canvas;
    const pick = (ev) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      this._pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      this._pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      this._raycaster.setFromCamera(this._pointerNDC, this.camera);
      const hits = this._raycaster.intersectObjects(this.pickMeshes, false);
      const hit = hits.find((h) => h.object.userData.idx != null);
      return hit ? hit.object.userData.idx : -1;
    };
    this._pickAtEvent = pick;
    canvas.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse' || ev.buttons !== 0) return;
      const idx = pick(ev);
      if (idx !== this.hover) this.setHover(idx);
      if (idx >= 0) {
        const html = this.tooltipFor?.(idx);
        if (html) this.showTip(html, ev); else this.hideTip();
      } else this.hideTip();
    });
    canvas.addEventListener('pointerdown', (ev) => {
      this._down = { x: ev.clientX, y: ev.clientY };
    });
    canvas.addEventListener('pointerup', (ev) => {
      if (!this._down) return;
      const dist = Math.hypot(ev.clientX - this._down.x, ev.clientY - this._down.y);
      this._down = null;
      if (dist < 7) {
        const idx = pick(ev);
        if (idx >= 0) this.select(idx);
      }
    });
    canvas.addEventListener('pointerleave', () => {
      if (this.hover !== -1) this.setHover(-1);
      this.hideTip();
    });
  }

  setHover(idx) {
    if (idx === this.hover) return;
    this.hover = idx;
    this.hoverChanged?.(idx);
    this.onHoverCallback?.(idx);
    if (idx < 0) this.hideTip();
  }

  showTip(html, ev) {
    if (!this.tip) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * this.w;
    const y = ((ev.clientY - rect.top) / rect.height) * this.h;
    this.tip.innerHTML = html;
    this.tip.style.left = `${clamp(x + 16, 8, Math.max(8, this.w - 190))}px`;
    this.tip.style.top = `${clamp(y + 16, 8, Math.max(8, this.h - 84))}px`;
    this.tip.classList.add('is-on');
  }

  hideTip() {
    this.tip?.classList.remove('is-on');
  }

  select(idx, emit = true) {
    if (idx == null || idx < 0 || idx >= this.count) return;
    this.selected = idx;
    this.selectChanged?.(idx);
    if (emit) this.onSelect?.(idx, this);
  }

  resize() {
    if (!this.built) return;
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    if (w === this._lastW && h === this._lastH) return;
    this._lastW = w;
    this._lastH = h;
    this.w = w;
    this.h = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.bleed) this._applyBleedFrame();
    this.onResize?.();
  }

  // Full-bleed compositions keep the 1600×900 canvas but can pan the
  // optical centre aside via an off-axis frustum, leaving room for the
  // reading panel without shrinking the WebGL window.
  setBleedFrame(frame) {
    this.bleed = frame || null;
    this._applyBleedFrame();
  }

  _applyBleedFrame() {
    if (!this.camera) return;
    const f = this.bleed;
    if (!f) return;
    const { shiftX = 0, shiftY = 0, zoom = 1 } = f;
    this.camera.zoom = zoom;
    this.camera.updateProjectionMatrix();
    if (this.w > 0 && this.h > 0) {
      if (shiftX || shiftY) {
        this.camera.setViewOffset(this.w, this.h, -shiftX, -shiftY, this.w, this.h);
      } else {
        this.camera.clearViewOffset();
      }
      this.camera.updateProjectionMatrix();
    }
  }

  activate() {
    this._ready();
    this.active = true;
    this.enteredAt = performance.now();
    if (this.controls) this.controls.enabled = true;
    this.resize();
  }

  deactivate() {
    this.active = false;
    if (this.controls) this.controls.enabled = false;
    this.hover = -1;
    this.hoverChanged?.(-1);
    this.hideTip();
  }

  tick(now, dt) {
    if (!this.active || !this.built) return;
    this.elapsed = (now - this.enteredAt) / 1000;
    this.controls?.update();
    this.update?.(this.elapsed, dt);
    this.scene.updateMatrixWorld(true);
    this._projectLabels();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this._ro?.disconnect();
    this.controls?.dispose();
    this.renderer?.dispose();
  }
}

/* ------------------------------------------------------------------ */
/* 01 · Cover — an electric field under the title                      */
/* ------------------------------------------------------------------ */
class EnergyField extends BaseChart {
  build() {
    this.scene.fog = new THREE.FogExp2(0x041b17, 0.032);
    this.camera.fov = 43;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0, 3.4, 11.5);
    this.camera.lookAt(0, 1.2, 0);
    this.pointer = { x: 0, y: 0 };
    this.scene.add(new THREE.AmbientLight(0xaff8e2, 1.5));

    const cols = 38;
    const rows = 25;
    const positions = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        positions.push(c, r, 0, c + 1, r, 0);
      }
    }
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 1; r++) {
        positions.push(c, r, 0, c, r + 1, 0);
      }
    }
    this.gridCols = cols;
    this.gridRows = rows;
    this.gridPos = new Float32Array(positions.length);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.gridPos, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0x4fd7b8,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.grid = new THREE.LineSegments(geo, mat);
    this.grid.frustumCulled = false;
    this.scene.add(this.grid);

    const count = 340;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 28;
      pts[i * 3 + 1] = Math.random() * 8 - 1.7;
      pts[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    this.dust = new THREE.Points(
      pgeo,
      new THREE.PointsMaterial({
        color: 0xd6ffd9,
        size: 0.035,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.dust);
    this.buildStrands();
    window.addEventListener('pointermove', (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }

  buildStrands() {
    // Three thin current lines weave behind the type.
    const curves = [
      [[-12, 0.4, -5], [-7, 2.1, -4], [-2, 1.1, -3], [4, 2.8, -4], [11, 1.0, -5]],
      [[-12, 3.3, -6], [-5, 2.4, -5], [1, 3.8, -5.5], [7, 4.8, -6], [12, 3.7, -6]],
    ];
    this.strandSprites = [];
    for (let i = 0; i < curves.length; i++) {
      const curve = new THREE.CatmullRomCurve3(curves[i].map((p) => new THREE.Vector3(...p)));
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 80, 0.012, 4, false),
        new THREE.MeshBasicMaterial({
          color: i ? 0xf2b54b : 0x55d9b9,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        })
      );
      this.scene.add(tube);
      for (let j = 0; j < 2; j++) {
        const s = glowSprite(i ? 0xf5c565 : 0x71f3d1, 0.35, 0.8);
        s.userData.curve = curve;
        s.userData.phase = j * 0.5 + i * 0.28;
        this.scene.add(s);
        this.strandSprites.push(s);
      }
    }
  }

  update(t) {
    const cols = this.gridCols;
    const rows = this.gridRows;
    const arr = this.gridPos;
    let k = 0;
    const height = (c, r) => {
      const x = (c / (cols - 1) - 0.5) * 27;
      const z = (r / (rows - 1) - 0.45) * 17;
      const wave = Math.sin(x * 0.5 + t * 0.55) * 0.32 + Math.sin(z * 0.66 - t * 0.38) * 0.36 + Math.sin((x + z) * 0.3 + t * 0.22) * 0.2;
      const bank = Math.exp(-(x * x) / 55) * 0.65;
      return wave + bank - 2.6;
    };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        arr[k++] = (c / (cols - 1) - 0.5) * 27;
        arr[k++] = height(c, r);
        arr[k++] = (r / (rows - 1) - 0.45) * 17;
        arr[k++] = ((c + 1) / (cols - 1) - 0.5) * 27;
        arr[k++] = height(c + 1, r);
        arr[k++] = (r / (rows - 1) - 0.45) * 17;
      }
    }
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 1; r++) {
        arr[k++] = (c / (cols - 1) - 0.5) * 27;
        arr[k++] = height(c, r);
        arr[k++] = (r / (rows - 1) - 0.45) * 17;
        arr[k++] = (c / (cols - 1) - 0.5) * 27;
        arr[k++] = height(c, r + 1);
        arr[k++] = ((r + 1) / (rows - 1) - 0.45) * 17;
      }
    }
    this.grid.geometry.attributes.position.needsUpdate = true;
    this.scene.position.x = -2.1;
    this.camera.position.x += (this.pointer.x * 0.85 - this.camera.position.x) * 0.035;
    this.camera.position.y += (3.4 - this.pointer.y * 0.5 - this.camera.position.y) * 0.035;
    this.camera.lookAt(0.2, 1.4, -1.2);
    this.dust.rotation.y = t * 0.015;
    for (const s of this.strandSprites) {
      const u = (t * (s.userData.curve === this.strandSprites[0].userData.curve ? 0.035 : 0.027) + s.userData.phase) % 1;
      s.position.copy(s.userData.curve.getPointAt(clamp(u, 0.0001, 0.9999)));
    }
  }
}

/* ------------------------------------------------------------------ */
/* 06 · Foundation — five glass pillars of qualities                   */
/* ------------------------------------------------------------------ */
class FoundationChart extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 5;
    this.data = [
      { name: '英语 · 高数', note: '在补，底子薄', level: 2.0, color: 0xe9ad47, tip: '英语、高数在补，底子薄；专升本最要紧的两门。' },
      { name: '电工基础', note: '还没学扎实', level: 1.7, color: 0xb8ca8d, tip: '电工基础还没学扎实；以后靠这个吃饭。' },
      { name: '说话办事', note: '算我的长处', level: 3.5, color: 0x4ad1b5, tip: '说话办事算我的长处，还得接着练。' },
      { name: '办公软件', note: '几乎不会', level: 1.0, color: 0x76aaa2, tip: '办公软件几乎不会；线上渠道要用。' },
      { name: '实习志愿', note: '0 经历', level: 0.32, color: 0x718d87, tip: '实习和志愿活动到现在一次都没有；寒假先去营业厅看看。' },
    ];
    this.grow = [0, 0, 0, 0, 0];
  }

  build() {
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.group.position.y = -0.15;
    const maxH = 3.45;
    this.maxH = maxH;
    this.xs = [-2.5, -1.25, 0, 1.25, 2.5];
    this.labels = [];
    this.bars = [];

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.15, 4.3, 0.14, 64),
      new THREE.MeshStandardMaterial({ color: 0x0a322b, metalness: 0.5, roughness: 0.45, transparent: true, opacity: 0.88 })
    );
    floor.position.y = -0.09;
    this.group.add(floor);
    for (const [r, o] of [[1.7, 0.18], [2.85, 0.14], [3.95, 0.28]]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.012, 6, 96),
        new THREE.MeshBasicMaterial({ color: 0x64d9bf, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.0;
      this.group.add(ring);
    }
    for (let i = 0; i < 5; i++) {
      const item = this.data[i];
      const hTarget = (item.level / 4) * maxH;
      const x = this.xs[i];
      const g = new THREE.Group();
      g.position.x = x;
      this.group.add(g);

      const shell = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.98, 4.02, 0.98, 2, 8, 2)),
        new THREE.LineBasicMaterial({ color: 0x6ab8a8, transparent: true, opacity: 0.12, depthWrite: false })
      );
      shell.position.y = 2.02;
      g.add(shell);

      const mat = new THREE.MeshStandardMaterial({
        color: item.color,
        emissive: item.color,
        emissiveIntensity: 0.28,
        roughness: 0.26,
        metalness: 0.38,
        transparent: true,
        opacity: 0.93,
      });
      const bar = new THREE.Mesh(new RoundedBoxGeometry(0.78, 1, 0.78, 5, 0.09), mat);
      bar.userData.idx = i;
      g.add(bar);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xeafff4,
        emissive: item.color,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.3,
      });
      const cap = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.065, 0.88, 4, 0.05), capMat);
      cap.userData.idx = i;
      g.add(cap);

      const halo = glowSprite(item.color, 1.3, 0.26);
      g.add(halo);

      const baseRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.014, 6, 44),
        new THREE.MeshBasicMaterial({ color: item.color, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = 0.04;
      g.add(baseRing);

      const label = this.addLabel(
        `<span class="cl-found-name">${item.name}</span><span class="cl-found-note">${item.note}</span>`,
        new THREE.Vector3(x, 0.3, 0),
        'cl-found',
        { parent: this.group }
      );
      this.labels.push(label);
      this.bars.push({ group: g, bar, cap, mat, capMat, halo, baseRing, h: hTarget, x });
      this.pickMeshes.push(bar, cap);
    }
    this.selectionRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.026, 8, 56),
      new THREE.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.selectionRing.rotation.x = Math.PI / 2;
    this.selectionRing.position.y = 0.045;
    this.group.add(this.selectionRing);

    this.spark = glowSprite(0xf4c766, 0.5, 0.55);
    this.scene.add(this.spark);
    this.makeOrbit({ target: [0, 1.75, 0], position: [5.3, 5.4, 8.6], minPolar: 0.72, maxPolar: 1.42, minAz: -0.55, maxAz: 0.55 });
    this.tooltipFor = (i) => this.data[i].tip;
    this.selectChanged = () => {
      this.selectionRing.position.x = this.xs[this.selected];
    };
    this.hoverChanged = (i) => {
      this.bars.forEach((b, idx) => {
        b.mat.emissiveIntensity = idx === i ? 0.7 : idx === this.selected ? 0.45 : 0.22;
      });
    };
  }

  update(t, dt) {
    const intro = this.reduced ? 1 : 1;
    for (let i = 0; i < 5; i++) {
      const grow = easeOutCubic(clamp((t - i * 0.09) / 0.95));
      this.grow[i] = grow;
      const b = this.bars[i];
      const h = Math.max(0.02, b.h * grow);
      b.bar.scale.y = h;
      b.bar.position.set(0, h / 2, 0);
      b.cap.position.set(0, h + 0.035, 0);
      b.halo.position.set(0, h + 0.15, 0);
      b.halo.material.opacity = 0.22 + 0.13 * Math.sin(t * 1.4 + i);
      this.labels[i].anchor.set(b.x, h + 0.55, 0);
    }
    this.selectionRing.position.x = this.xs[this.selected];
    this.selectionRing.material.opacity = 0.7 + 0.2 * Math.sin(t * 2);
    this.selectionRing.scale.setScalar(1 + 0.03 * Math.sin(t * 2));
    this.spark.position.set(Math.cos(t * 0.7) * 3.5, 2.2 + Math.sin(t * 0.9) * 1.4, Math.sin(t * 0.7) * 3.0);
    this.spark.material.opacity = 0.4 + 0.25 * Math.sin(t * 1.7);
  }
}

/* ------------------------------------------------------------------ */
/* 08 · Super's life-career rainbow, rebuilt as four 3D arcs            */
/* ------------------------------------------------------------------ */
class RainbowChart extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 4;
    this.roles = [
      { key: 'student', name: '学生', range: '6–22 岁', from: 6, to: 22, radius: 4.62, color: 0x37cfb0, tip: '学生 · 6–22 岁。现在 19 岁，正在这条轨道上。' },
      { key: 'worker', name: '工作者', range: '22–60 岁', from: 22, to: 60, radius: 3.88, color: 0x7dd9be, tip: '工作者 · 22–60 岁。毕业后走上岗位，把本事变成服务。' },
      { key: 'child', name: '子女', range: '0–65 岁', from: 0, to: 65, radius: 3.14, color: 0xe8ae4b, tip: '子女 · 0–65 岁。一直存在的家庭身份。' },
      { key: 'leisure', name: '休闲者', range: '全龄', from: 0, to: 80, radius: 2.4, color: 0x7eb7c6, tip: '休闲者 · 全龄。生活不只一条轨道，给自己留一点余量。' },
    ];
    this.levels = [0, 0, 0, 0];
  }

  build() {
    const g = new THREE.Group();
    this.group = g;
    this.scene.add(g);
    const tube = 0.15;
    this.roleMeshes = [];
    this.roleMats = [];
    this.roleGlowMats = [];

    // faint floor glow behind the rainbow
    const backdrop = glowSprite(0x1d7564, 9.0, 0.17);
    backdrop.position.set(0, 2.2, -1.8);
    this.scene.add(backdrop);

    // A thin outer scale arc and ticks.
    const scalePoints = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI;
      scalePoints.push(new THREE.Vector3(Math.cos(a) * 5.12, Math.sin(a) * 5.12, -0.05));
    }
    const scaleLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(scalePoints),
      new THREE.LineBasicMaterial({ color: 0x9ed7c9, transparent: true, opacity: 0.22, depthWrite: false })
    );
    g.add(scaleLine);
    const tickSeg = [];
    for (let age = 0; age <= 80; age += 2.5) {
      const a = Math.PI * (1 - age / 80);
      const major = age % 10 === 0;
      tickSeg.push(
        Math.cos(a) * (major ? 5.02 : 5.08), Math.sin(a) * (major ? 5.02 : 5.08), 0,
        Math.cos(a) * 5.18, Math.sin(a) * 5.18, 0
      );
    }
    const ticks = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tickSeg, 3)),
      new THREE.LineBasicMaterial({ color: 0xb6e9dc, transparent: true, opacity: 0.34, depthWrite: false })
    );
    g.add(ticks);

    this.roles.forEach((role, i) => {
      const endAngle = Math.PI * (1 - role.to / 80);
      const span = Math.PI * ((role.to - role.from) / 80);
      const mat = new THREE.MeshStandardMaterial({
        color: role.color,
        emissive: role.color,
        emissiveIntensity: 0.48,
        roughness: 0.25,
        metalness: 0.35,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(role.radius, tube, 14, 128, span), mat);
      mesh.rotation.z = endAngle;
      mesh.position.z = i * 0.025;
      mesh.userData.idx = i;
      g.add(mesh);
      this.roleMeshes.push(mesh);
      this.roleMats.push(mat);

      const gm = new THREE.MeshBasicMaterial({
        color: role.color,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const glowMesh = new THREE.Mesh(new THREE.TorusGeometry(role.radius, tube * 2.1, 8, 128, span), gm);
      glowMesh.rotation.z = endAngle;
      glowMesh.position.z = i * 0.025 - 0.015;
      g.add(glowMesh);
      this.roleGlowMats.push(gm);

      for (const aa of [endAngle, endAngle + span]) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(tube * 1.02, 14, 10), mat);
        cap.position.set(Math.cos(aa) * role.radius, Math.sin(aa) * role.radius, i * 0.025);
        g.add(cap);
      }
    });

    // age ticks, written in DOM so the numbers stay crisp
    this.ageLabels = [];
    // 20 is intentionally omitted: the gold “现在 · 19 岁” marker sits right above it.
    for (const age of [0, 40, 60, 80]) {
      const a = Math.PI * (1 - age / 80);
      const e = this.addLabel(`${age}<small>岁</small>`, new THREE.Vector3(Math.cos(a) * 5.62, Math.sin(a) * 5.62, 0), 'cl-rainbow-age');
      this.ageLabels.push(e);
    }

    // the "now" ray: a golden radial line through all four life roles
    const nowAngle = Math.PI * (1 - 19 / 80);
    const nx = Math.cos(nowAngle);
    const ny = Math.sin(nowAngle);
    const ray = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(nx * 1.9, ny * 1.9, 0.3),
        new THREE.Vector3(nx * 5.32, ny * 5.32, 0.3),
      ]),
      new THREE.LineDashedMaterial({
        color: 0xffc968,
        transparent: true,
        opacity: 0.8,
        dashSize: 0.16,
        gapSize: 0.12,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    ray.computeLineDistances();
    g.add(ray);
    this.nowDots = [];
    for (const r of this.roles) {
      const dot = glowSprite(0xffd275, 0.68, 0.95);
      dot.position.set(nx * r.radius, ny * r.radius, 0.34);
      g.add(dot);
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 14, 10),
        new THREE.MeshBasicMaterial({ color: 0xffe5ac, toneMapped: false })
      );
      core.position.copy(dot.position);
      g.add(core);
      this.nowDots.push(dot, core);
    }
    this.nowLabel = this.addLabel(
      '<i></i>现在 · 19 岁',
      new THREE.Vector3(nx * 5.88, ny * 5.88 + 0.12, 0.36),
      'cl-rainbow-now'
    );

    // small dust for depth
    const pts = [];
    for (let i = 0; i < 150; i++) {
      pts.push((Math.random() - 0.5) * 12, Math.random() * 6 - 0.3, (Math.random() - 0.5) * 4 - 1.5);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0x9be7d3, size: 0.028, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    g.add(this.dust);

    this.pickMeshes = [...this.roleMeshes];
    this.makeOrbit({ target: [0, 2.15, 0], position: [0.5, 4.55, 12.6], minPolar: 0.86, maxPolar: 1.46, minAz: -0.42, maxAz: 0.42 });
    this.tooltipFor = (i) => {
      const r = this.roles[i];
      return `<b>${r.name}</b><span>${r.range}</span>`;
    };
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    const intro = easeOutCubic(clamp(t / 0.9));
    for (let i = 0; i < this.roles.length; i++) {
      const target = i === this.selected ? 1 : (i === this.hover ? 0.5 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      this.roleMats[i].emissiveIntensity = (0.3 + 0.85 * lv + 0.08 * Math.sin(t * 2 + i)) * intro;
      this.roleMats[i].opacity = (0.35 + 0.62 * lv) * (0.25 + 0.75 * intro);
      this.roleGlowMats[i].opacity = (0.05 + 0.2 * lv) * intro;
      this.roleMeshes[i].scale.setScalar(1 + 0.006 * lv);
    }
    this.nowLabel.el.style.opacity = String(intro);
    for (let j = 0; j < this.nowDots.length; j++) {
      const s = 1 + 0.12 * Math.sin(t * 2.4 + j * 0.4);
      this.nowDots[j].scale.setScalar(j % 2 ? 1 : s);
    }
    this.ageLabels.forEach((e) => (e.el.style.opacity = String(0.55 + 0.45 * intro)));
    this.dust.rotation.z = Math.sin(t * 0.1) * 0.02;
  }
}

/* ------------------------------------------------------------------ */
/* 10 · Holland hexagon, a 6-column radar landscape                     */
/* ------------------------------------------------------------------ */
class HollandChart extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 6;
    this.axes = [
      { letter: 'R', name: '现实型', value: 30, color: 0xf1b54b, desc: '喜欢动手、摆弄具体的东西', pct: '六项最高' },
      { letter: 'S', name: '社会型', value: 26, color: 0x3ed1b5, desc: '愿意帮人，愿意与人打交道', pct: '第二高' },
      { letter: 'A', name: '艺术型', value: 20, color: 0x8fd8bf, desc: '有自己的感受和审美', pct: '20 分' },
      { letter: 'E', name: '企业型', value: 12, color: 0x6fb4a7, desc: '企业型 · 12 分', pct: '12 分' },
      { letter: 'C', name: '常规型', value: 10, color: 0x5a9c92, desc: '常规型 · 10 分', pct: '10 分' },
      { letter: 'I', name: '研究型', value: 5, color: 0x4f857d, desc: '研究型 · 5 分', pct: '5 分' },
    ];
    this.levels = [0, 0, 0, 0, 0, 0];
  }

  build() {
    const g = new THREE.Group();
    this.group = g;
    this.scene.add(g);
    const R = 3.72;
    this.R = R;
    this.maxH = 3.35;
    this.labels = [];
    this.cols = [];
    this.angle = (i) => -Math.PI / 2 + (i * Math.PI) / 3;

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 4.95, 0.1, 72),
      new THREE.MeshStandardMaterial({ color: 0x082e28, metalness: 0.55, roughness: 0.4, transparent: true, opacity: 0.9 })
    );
    floor.position.y = -0.08;
    g.add(floor);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.72, 0.018, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x62d8c0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rim.rotation.x = Math.PI / 2;
    g.add(rim);

    const lineMat = new THREE.LineBasicMaterial({ color: 0x92d8ca, transparent: true, opacity: 0.25, depthWrite: false });
    for (const rr of [1.22, 2.45, 3.68]) {
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const a = this.angle(i % 6);
        pts.push(new THREE.Vector3(Math.cos(a) * rr, 0.015, Math.sin(a) * rr));
      }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    }
    const axesPts = [];
    for (let i = 0; i < 6; i++) {
      const a = this.angle(i);
      axesPts.push(0, 0.015, 0, Math.cos(a) * R, 0.015, Math.sin(a) * R);
    }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(axesPts, 3)), lineMat));

    // data polygon surface
    const tops = [];
    for (let i = 0; i < 6; i++) {
      const a = this.angle(i);
      const h = (this.axes[i].value / 30) * this.maxH;
      tops.push(new THREE.Vector3(Math.cos(a) * R * 0.88, h, Math.sin(a) * R * 0.88));
    }
    const avg = tops.reduce((s, p) => s + p.y, 0) / 6;
    const fan = [];
    for (let i = 0; i < 6; i++) {
      const p = tops[i];
      const q = tops[(i + 1) % 6];
      fan.push(0, avg, 0, p.x, p.y, p.z, q.x, q.y, q.z);
    }
    const fanGeo = new THREE.BufferGeometry();
    fanGeo.setAttribute('position', new THREE.Float32BufferAttribute(fan, 3));
    const fanMesh = new THREE.Mesh(
      fanGeo,
      new THREE.MeshBasicMaterial({ color: 0x37bca2, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    g.add(fanMesh);
    const outline = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(tops),
      new THREE.LineBasicMaterial({ color: 0x8cebd4, transparent: true, opacity: 0.35, depthWrite: false })
    );
    g.add(outline);
    const spokes = [];
    for (const p of tops) spokes.push(0, avg, 0, p.x, p.y, p.z);
    g.add(
      new THREE.LineSegments(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(spokes, 3)),
        new THREE.LineBasicMaterial({ color: 0x8cebd4, transparent: true, opacity: 0.18, depthWrite: false })
      )
    );

    for (let i = 0; i < 6; i++) {
      const item = this.axes[i];
      const a = this.angle(i);
      const x = Math.cos(a) * R;
      const z = Math.sin(a) * R;
      const h = (item.value / 30) * this.maxH;
      const mat = new THREE.MeshStandardMaterial({
        color: item.color,
        emissive: item.color,
        emissiveIntensity: 0.38,
        roughness: 0.3,
        metalness: 0.35,
        transparent: true,
        opacity: 0.95,
      });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 1, 24), mat);
      col.position.set(x, h / 2, z);
      col.scale.y = h;
      col.userData.idx = i;
      g.add(col);
      const capMat = new THREE.MeshStandardMaterial({ color: 0xeafff5, emissive: item.color, emissiveIntensity: 0.9, roughness: 0.22, metalness: 0.2 });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 24), capMat);
      cap.position.set(x, h + 0.01, z);
      cap.userData.idx = i;
      g.add(cap);
      const halo = glowSprite(item.color, 1.1, 0.3);
      halo.position.set(x, h + 0.1, z);
      g.add(halo);
      const foot = new THREE.Mesh(
        new THREE.RingGeometry(0.23, 0.4, 28),
        new THREE.MeshBasicMaterial({ color: item.color, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
      );
      foot.rotation.x = -Math.PI / 2;
      foot.position.set(x, 0.035, z);
      g.add(foot);

      const label = this.addLabel(
        `<span class="cl-holland-name"><i style="color:#${item.color.toString(16).padStart(6, '0')}">${item.letter}</i>${item.name}</span><b class="cl-holland-val">${item.value}</b>`,
        new THREE.Vector3(x * 1.14, h + 0.4, z * 1.14),
        'cl-holland'
      );
      this.labels.push(label);
      this.cols.push({ col, cap, mat, capMat, halo, foot, h });
      this.pickMeshes.push(col, cap);
    }

    this.spark = glowSprite(0xffd176, 0.45, 0.6);
    this.scene.add(this.spark);
    const stars = [];
    for (let i = 0; i < 100; i++) stars.push((Math.random() - 0.5) * 13, Math.random() * 7, (Math.random() - 0.5) * 9 - 2);
    this.stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)),
      new THREE.PointsMaterial({ color: 0x9be8d6, size: 0.028, transparent: true, opacity: 0.4, depthWrite: false })
    );
    this.scene.add(this.stars);

    this.makeOrbit({ target: [0, 1.55, 0], position: [1.1, 6.65, 11.45], minPolar: 0.7, maxPolar: 1.35, minAz: -0.55, maxAz: 0.55 });
    this.tooltipFor = (i) => {
      const a = this.axes[i];
      return `<b>${a.letter} · ${a.name}</b><span>${a.value} 分 · ${a.pct}</span>`;
    };
    this.selectChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-active', i === idx));
    };
    this.hoverChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-hover', i === idx));
    };
    this.selectChanged(this.selected);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    const intro = easeOutCubic(clamp(t / 0.95));
    for (let i = 0; i < 6; i++) {
      const target = i === this.selected ? 1 : (i === this.hover ? 0.55 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      const c = this.cols[i];
      c.mat.emissiveIntensity = (0.24 + 0.75 * lv + 0.05 * Math.sin(t * 2 + i)) * intro;
      c.capMat.emissiveIntensity = (0.68 + 0.6 * lv) * intro;
      c.halo.material.opacity = (0.18 + 0.32 * lv) * intro;
      c.col.scale.x = c.col.scale.z = 1 + 0.035 * lv;
      c.halo.scale.setScalar(1.1 + 0.16 * lv + 0.04 * Math.sin(t * 2 + i));
      c.foot.material.opacity = 0.23 + 0.33 * lv;
    }
    this.spark.position.set(Math.cos(-t * 0.35) * 4.8, 2.0 + Math.sin(t * 0.8) * 1.2, Math.sin(-t * 0.35) * 4.8);
    this.spark.material.opacity = 0.35 + 0.25 * Math.sin(t * 1.8);
    this.stars.rotation.y = t * 0.01;
  }
}

/* ------------------------------------------------------------------ */
/* 15 · Industry — a particle globe with travelling power arcs         */
/* ------------------------------------------------------------------ */
class IndustryOrbit extends BaseChart {
  build() {
    this.camera.fov = 32;
    this.camera.updateProjectionMatrix();
    this.makeOrbit({ target: [0, 0, 0], position: [0.5, 2.1, 7.8], minPolar: 0.7, maxPolar: 1.5, minAz: -Infinity, maxAz: Infinity, autoRotate: true, speed: 0.42 });
    this.world = new THREE.Group();
    this.scene.add(this.world);

    const globe = new THREE.Group();
    this.globe = globe;
    this.world.add(globe);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(2.03, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0x05231f })
    );
    globe.add(core);
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(2.075, 28, 16),
      new THREE.MeshBasicMaterial({ color: 0x62d9c1, wireframe: true, transparent: true, opacity: 0.075, depthWrite: false })
    );
    globe.add(wire);

    const count = 2100;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cA = new THREE.Color(0x5ce5c7);
    const cB = new THREE.Color(0xf1ba5b);
    const cC = new THREE.Color(0xb5f8e6);
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const rr = Math.sqrt(1 - y * y);
      const theta = i * 2.399963229728653;
      const rad = 2.15 + Math.sin(i * 1.7) * 0.01;
      positions[i * 3] = Math.cos(theta) * rr * rad;
      positions[i * 3 + 1] = y * rad;
      positions[i * 3 + 2] = Math.sin(theta) * rr * rad;
      const cn = cA.clone().lerp(cB, Math.pow(Math.abs(y), 2.2) * 0.55 + Math.random() * 0.14).lerp(cC, Math.random() * 0.15);
      colors[i * 3] = cn.r;
      colors[i * 3 + 1] = cn.g;
      colors[i * 3 + 2] = cn.b;
    }
    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pgeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.points = new THREE.Points(
      pgeo,
      new THREE.PointsMaterial({ size: 0.036, vertexColors: true, transparent: true, opacity: 0.94, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
    );
    globe.add(this.points);

    const halo = glowSprite(0x33a991, 6.0, 0.2);
    halo.position.z = -1.1;
    this.scene.add(halo);

    // orbital rings
    for (const [r, tilt, op, col] of [[2.8, 0.4, 0.22, 0x56cdb4], [3.22, -0.32, 0.14, 0xe4af57]]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.012, 6, 140),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ring.rotation.x = Math.PI / 2 + tilt;
      ring.rotation.y = tilt * 0.7;
      this.world.add(ring);
    }

    // travelling power-flow arcs
    this.arcs = [];
    this.arcPulses = [];
    const seeds = [[0.2, 0.5, 1.2, 2.7], [1.1, -0.3, -1.6, 0.6], [-0.6, 0.2, 0.7, -1.4], [2.2, 0.9, -0.9, -0.8], [0.9, -1.3, -0.5, 1.9], [-1.2, 0.8, 1.5, 1.2], [1.7, 1.5, -1.8, -1.8]];
    for (let j = 0; j < seeds.length; j++) {
      const [x1, y1, x2, y2] = seeds[j];
      const z1 = Math.sqrt(Math.max(0.1, 1 - x1 * x1 - y1 * y1)) * 1.9 * (y1 > 0 ? -1 : 1);
      const z2 = Math.sqrt(Math.max(0.1, 1 - x2 * x2 - y2 * y2)) * 1.9 * (y2 > 0 ? -1 : 1);
      const start = new THREE.Vector3(x1, y1, z1).normalize().multiplyScalar(2.15);
      const end = new THREE.Vector3(x2, y2, z2).normalize().multiplyScalar(2.15);
      const mid = start.clone().add(end).normalize().multiplyScalar(2.1 + 0.62 + Math.abs(x1 - x2) * 0.28);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.016, 4, false),
        new THREE.MeshBasicMaterial({ color: j % 3 === 0 ? 0xf1bd63 : 0x62e4c8, transparent: true, opacity: 0.35 + (j % 3) * 0.06, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
      );
      globe.add(tube);
      this.arcs.push({ curve, mesh: tube });
      for (let p = 0; p < 1; p++) {
        const pulse = glowSprite(j % 3 === 0 ? 0xffd47d : 0x9affdf, 0.46, 0.9);
        globe.add(pulse);
        this.arcPulses.push({ sprite: pulse, curve, phase: j * 0.173 + p * 0.5, speed: 0.07 + (j % 4) * 0.014 });
      }
    }

    // a few fixed stars outside
    const stars = [];
    for (let i = 0; i < 160; i++) stars.push((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 9 - 1);
    this.stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)),
      new THREE.PointsMaterial({ color: 0x86d9c6, size: 0.026, transparent: true, opacity: 0.42, depthWrite: false })
    );
    this.scene.add(this.stars);

    // a soft gold satellite beacon
    this.beacon = glowSprite(0xf4bc62, 0.75, 0.85);
    this.scene.add(this.beacon);
  }

  update(t) {
    const intro = easeOutCubic(clamp(t / 1.1));
    this.world.scale.setScalar(0.86 + 0.14 * intro);
    this.globe.rotation.y = t * 0.085;
    this.globe.rotation.x = 0.14 + Math.sin(t * 0.22) * 0.025;
    this.globe.updateWorldMatrix(true, false);
    for (const a of this.arcPulses) {
      const u = (t * a.speed + a.phase) % 1;
      const pt = a.curve.getPointAt(clamp(u, 0.0001, 0.9999));
      a.sprite.position.copy(this.globe.localToWorld(pt.clone()));
      a.sprite.material.opacity = 0.35 + 0.55 * Math.sin(Math.PI * u);
    }
    this.beacon.position.set(Math.cos(t * 0.37) * 3.22, Math.sin(t * 0.52) * 0.65 + 0.15, Math.sin(t * 0.37) * 3.22);
    this.beacon.material.opacity = 0.45 + 0.35 * Math.sin(t * 1.5 + 1);
    this.stars.rotation.y = t * 0.012;
  }
}

/* ------------------------------------------------------------------ */
/* 16 · Family career tree, a 3D genealogy of small businesses         */
/* ------------------------------------------------------------------ */
class FamilyTreeChart extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 5;
    this.nodes = [
      { x: -1.86, y: 2.10, z: 0, name: '爷爷奶奶', tag: '老一辈 · 农民', title: '爷爷奶奶', role: '爸爸的父母', detail: '爷爷奶奶都是农民，一辈子靠种地生活。', color: 0xe9ac48, key: 'paternalGP' },
      { x: 1.86, y: 2.10, z: 0, name: '姥姥姥爷', tag: '老一辈 · 农民', title: '姥姥姥爷', role: '妈妈这一支的长辈', detail: '姥姥姥爷都是农民，一辈子靠种地生活。', color: 0x72b9d2, key: 'maternalGP' },
      { x: -1.55, y: 0.34, z: 0.18, name: '爸爸', tag: '爸爸', title: '个体工商户', role: '小店 · 亲力亲为', detail: '自己开个小店，起早贪黑、亲力亲为', color: 0x3fc6ae, key: 'father' },
      { x: 1.55, y: 0.34, z: 0.18, name: '妈妈', tag: '妈妈', title: '个体工商户', role: '小摊 · 做点小买卖', detail: '在镇上摆个小摊，做点小买卖', color: 0x7fd0c5, key: 'mother' },
      { x: 0, y: -1.32, z: 0.48, name: '我 · 郭恒君', tag: '我 · 郭恒君', title: '电力客户服务与管理', role: '郑电专 · 2026 级', detail: '目标：专升本 → 供电服务公司', color: 0x59e1b9, key: 'me' },
    ];
    this.levels = [0, 0, 0, 0, 0];
  }

  build() {
    const g = new THREE.Group();
    this.group = g;
    g.position.y = -0.08;
    this.scene.add(g);
    this.labels = [];
    this.nodeObjs = [];

    // a dark plate with concentric rings
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(4.25, 4.4, 0.12, 72),
      new THREE.MeshStandardMaterial({ color: 0x082c26, metalness: 0.5, roughness: 0.42, transparent: true, opacity: 0.9 })
    );
    base.position.y = -2.35;
    g.add(base);
    for (const [r, o] of [[2.15, 0.15], [3.35, 0.15], [4.15, 0.24]]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.013, 6, 100),
        new THREE.MeshBasicMaterial({ color: 0x66d9c0, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -2.28;
      g.add(ring);
    }

    // connector paths (3D curved trunk and branches)
    const paths = [
      // 父系：爷爷奶奶只有爸爸这一条线
      [[-1.86, 1.94, 0], [-1.86, 1.45, 0.03], [-1.58, 0.92, 0.12], [-1.55, 0.60, 0.18]],
      // 母系：姥姥姥爷是独立分支，只连着妈妈
      [[1.86, 1.94, 0], [1.86, 1.45, 0.03], [1.58, 0.92, 0.12], [1.55, 0.60, 0.18]],
      // 爸爸、妈妈在「我」这里汇合
      [[-1.55, 0.06, 0.18], [-1.5, -0.24, 0.28], [-0.82, -0.50, 0.38], [0, -0.64, 0.42]],
      [[1.55, 0.06, 0.18], [1.5, -0.24, 0.28], [0.82, -0.50, 0.38], [0, -0.64, 0.42]],
      [[0, -0.64, 0.42], [0, -0.9, 0.46], [0, -1.03, 0.48]],
    ];
    const lineMat = new THREE.MeshStandardMaterial({ color: 0x7fdac6, emissive: 0x2d9f8b, emissiveIntensity: 0.55, transparent: true, opacity: 0.64, roughness: 0.34, metalness: 0.25 });
    this.curves = [];
    paths.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.22);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, idx === 0 || idx === 1 || idx === 4 ? 0.035 : 0.024, 5, false), lineMat);
      g.add(mesh);
      this.curves.push(curve);
      if (idx > 0) {
        const sp = glowSprite(0x98ffe1, 0.32, 0.85);
        g.add(sp);
        this.curves[this.curves.length - 1] = curve;
        this.cyclePulse = this.cyclePulse || [];
        this.cyclePulse.push({ sprite: sp, curve, speed: 0.09 + (idx % 3) * 0.018, phase: idx * 0.13 });
      }
    });

    this.nodes.forEach((n, i) => {
      const ng = new THREE.Group();
      ng.position.set(n.x, n.y, n.z);
      g.add(ng);

      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.78, 0.14, 40),
        new THREE.MeshStandardMaterial({ color: 0x0d3a32, metalness: 0.45, roughness: 0.38 })
      );
      foot.position.y = -0.07;
      foot.userData.idx = i;
      ng.add(foot);
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.7, 0.023, 8, 64),
        new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.02;
      ng.add(rim);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.13, 0.38, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0.1, depthWrite: false })
      );
      beam.position.y = 0.24;
      ng.add(beam);
      const orbMat = new THREE.MeshStandardMaterial({
        color: n.color,
        emissive: n.color,
        emissiveIntensity: 0.62,
        roughness: 0.2,
        metalness: 0.3,
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 20), orbMat);
      orb.position.y = 0.58;
      orb.userData.idx = i;
      ng.add(orb);
      const halo = glowSprite(n.color, 1.35, 0.36);
      halo.position.y = 0.58;
      ng.add(halo);
      this.nodeObjs.push({ ng, orb, orbMat, halo, rim, foot, label: null, y: n.y });
      this.pickMeshes.push(foot, orb);

      const html = `<span class="cl-tree-tag">${n.tag}</span><strong>${n.title}</strong><small>${n.role}</small>`;
      const yOff = i === 4 ? -0.88 : 1.0;
      const label = this.addLabel(html, new THREE.Vector3(n.x, n.y + yOff, n.z), 'cl-tree', { parent: g });
      this.labels.push(label);
      this.nodeObjs[i].label = label;
    });

    this.sparkle = glowSprite(0xf1c267, 0.65, 0.6);
    this.scene.add(this.sparkle);
    const stars = [];
    for (let i = 0; i < 100; i++) stars.push((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6 - 2);
    this.stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)),
      new THREE.PointsMaterial({ color: 0x82ddc8, size: 0.027, transparent: true, opacity: 0.4, depthWrite: false })
    );
    this.scene.add(this.stars);

    this.makeOrbit({ target: [0, 0.42, 0], position: [0.55, 2.65, 11.55], minPolar: 0.78, maxPolar: 1.46, minAz: -0.52, maxAz: 0.52 });
    this.tooltipFor = (i) => `<b>${this.nodes[i].name}</b><span>${this.nodes[i].detail}</span>`;
    this.selectChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-active', i === idx));
    };
    this.hoverChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-hover', i === idx));
    };
    this.selectChanged(this.selected);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    const intro = easeOutCubic(clamp(t / 0.95));
    this.group.scale.setScalar(0.93 + 0.07 * intro);
    for (let i = 0; i < this.count; i++) {
      const target = i === this.selected ? 1 : (i === this.hover ? 0.5 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      const o = this.nodeObjs[i];
      o.orb.scale.setScalar(1 + 0.12 * lv + 0.035 * Math.sin(t * 2.2 + i));
      o.orb.position.y = 0.58 + Math.sin(t * 1.2 + i * 1.7) * 0.035 + 0.06 * lv;
      o.orbMat.emissiveIntensity = (0.42 + 0.72 * lv + 0.05 * Math.sin(t * 2 + i)) * intro;
      o.halo.material.opacity = (0.18 + 0.36 * lv) * intro;
      o.halo.position.y = o.orb.position.y;
      o.rim.material.opacity = 0.4 + 0.45 * lv;
    }
    for (const p of this.cyclePulse || []) {
      const u = (t * p.speed + p.phase) % 1;
      p.sprite.position.copy(p.curve.getPointAt(clamp(u, 0.0001, 0.9999)));
      p.sprite.material.opacity = 0.35 + 0.48 * Math.sin(Math.PI * u);
    }
    this.sparkle.position.set(Math.cos(t * 0.42) * 3.7, 1.25 + Math.sin(t * 0.7) * 1.25, Math.sin(t * 0.42) * 2.0);
    this.sparkle.material.opacity = 0.32 + 0.24 * Math.sin(t * 1.8);
    this.stars.rotation.y = t * 0.008;
  }
}

/* ------------------------------------------------------------------ */
/* 21 · SWOT — four floating slabs on a glass board                     */
/* ------------------------------------------------------------------ */
class SwotBoard extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 4;
    this.items = [
      { letter: 'S', name: '优势', color: 0x2dbca1, x: -1.25, z: -1.0, detail: '动手能力强，做事踏实；专业全国第一、行业背景深；每天坐得住 2–3 小时。' },
      { letter: 'O', name: '机会', color: 0xdc9f3b, x: 1.25, z: -1.0, detail: '“十五五”电网投资超 5 万亿，配网占一半；专升本计划充足，供电服务岗一直要人。' },
      { letter: 'W', name: '劣势', color: 0x789f98, x: -1.25, z: 1.0, detail: '证书一张没有；实习没做过；高数是弱项；专科学历在国网统招里不占优。' },
      { letter: 'T', name: '威胁', color: 0xc97558, x: 1.25, z: 1.0, detail: 'AI 已经能接掉不少常规应答；本科生一起抢岗；专升本每年分数也会浮动。' },
    ];
    this.levels = [0, 0, 0, 0];
  }

  build() {
    const g = new THREE.Group();
    this.group = g;
    this.scene.add(g);
    this.cards = [];
    this.labels = [];

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.05, 4.2, 0.12, 72),
      new THREE.MeshStandardMaterial({ color: 0x082c27, metalness: 0.55, roughness: 0.42, transparent: true, opacity: 0.9 })
    );
    floor.position.y = -0.2;
    g.add(floor);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(3.95, 0.018, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x67dcc4, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.11;
    g.add(rim);
    const axisMat = new THREE.LineBasicMaterial({ color: 0xb9e9db, transparent: true, opacity: 0.25, depthWrite: false });
    g.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-3.1, -0.11, 0), new THREE.Vector3(3.1, -0.11, 0),
        new THREE.Vector3(0, -0.11, -2.7), new THREE.Vector3(0, -0.11, 2.7),
      ]),
      axisMat
    ));

    for (let i = 0; i < 4; i++) {
      const it = this.items[i];
      const card = new THREE.Group();
      card.position.set(it.x, 0.02, it.z);
      g.add(card);
      const slabMat = new THREE.MeshStandardMaterial({
        color: it.color,
        emissive: it.color,
        emissiveIntensity: 0.26,
        roughness: 0.26,
        metalness: 0.32,
        transparent: true,
        opacity: 0.94,
      });
      const slab = new THREE.Mesh(new RoundedBoxGeometry(2.28, 0.18, 1.82, 5, 0.13), slabMat);
      slab.position.y = 0.09;
      slab.userData.idx = i;
      card.add(slab);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new RoundedBoxGeometry(2.31, 0.21, 1.85, 3, 0.13)),
        new THREE.LineBasicMaterial({ color: 0xdffff6, transparent: true, opacity: 0.22, depthWrite: false })
      );
      edges.position.y = 0.09;
      card.add(edges);
      const halo = glowSprite(it.color, 1.9, 0.15);
      halo.position.set(0, 0.1, 0);
      halo.scale.set(2.2, 0.75, 1);
      card.add(halo);
      const label = this.addLabel(`<b class="swot-letter">${it.letter}</b><span class="swot-label">${it.name}</span>`, new THREE.Vector3(0, 0.28, 0), 'cl-swot', { parent: card });
      this.labels.push(label);
      this.cards.push({ card, slab, slabMat, edges, halo, label, y: 0.02 });
      this.pickMeshes.push(slab);
    }

    const pts = [];
    for (let i = 0; i < 130; i++) pts.push((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 6 + 1, (Math.random() - 0.5) * 8 - 1.5);
    this.stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)),
      new THREE.PointsMaterial({ color: 0x93e3d0, size: 0.026, transparent: true, opacity: 0.36, depthWrite: false })
    );
    this.scene.add(this.stars);
    this.spark = glowSprite(0xffcf7b, 0.5, 0.55);
    this.scene.add(this.spark);

    this.makeOrbit({ target: [0, 0.18, 0], position: [3.7, 6.2, 8.9], minPolar: 0.68, maxPolar: 1.36, minAz: -0.55, maxAz: 0.55 });
    this.tooltipFor = (i) => `<b>${this.items[i].letter} · ${this.items[i].name}</b><span>${this.items[i].detail}</span>`;
    this.selectChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-active', i === idx));
    };
    this.hoverChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-hover', i === idx));
    };
    this.selectChanged(this.selected);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    const intro = easeOutCubic(clamp(t / 0.9));
    this.group.scale.setScalar(0.94 + 0.06 * intro);
    for (let i = 0; i < 4; i++) {
      const target = i === this.selected ? 1 : (i === this.hover ? 0.56 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      const c = this.cards[i];
      c.card.position.y = 0.02 + 0.16 * lv + Math.sin(t * 0.9 + i * 1.3) * 0.012;
      c.slabMat.emissiveIntensity = (0.2 + 0.64 * lv + 0.04 * Math.sin(t * 2 + i)) * intro;
      c.slabMat.opacity = (0.82 + 0.16 * lv) * (0.3 + 0.7 * intro);
      c.halo.material.opacity = (0.08 + 0.22 * lv) * intro;
      c.edges.material.opacity = 0.12 + 0.25 * lv;
    }
    this.spark.position.set(Math.cos(t * 0.43) * 3.7, 1.45 + Math.sin(t * 0.7) * 1.2, Math.sin(t * 0.43) * 2.7);
    this.spark.material.opacity = 0.32 + 0.28 * Math.sin(t * 1.7);
    this.stars.rotation.y = t * 0.008;
  }
}

/* ------------------------------------------------------------------ */
/* 22 · Decision bars — four routes, four weighted scores              */
/* ------------------------------------------------------------------ */
class DecisionBars extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 4;
    this.items = [
      { score: 87, tag: '首选', name: '专升本（电气类）→ 供电服务公司', color: 0xf0b64d },
      { score: 74, tag: '冲刺', name: '专升本（电气类）→ 国网统招', color: 0x3bceb0 },
      { score: 63, tag: '备选', name: '专科毕业直接进供电服务公司', color: 0x6ab7a7 },
      { score: 48, tag: '保底', name: '专科毕业去 95598 坐席', color: 0x789994 },
    ];
    this.levels = [0, 0, 0, 0];
  }

  build() {
    const g = new THREE.Group();
    this.group = g;
    this.scene.add(g);
    this.maxH = 3.76;
    const maxH = this.maxH;
    this.xs = [-2.42, -0.81, 0.81, 2.42];
    this.labels = [];
    this.bars = [];
    this.ticks = [];

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.3, 4.45, 0.12, 72),
      new THREE.MeshStandardMaterial({ color: 0x092e28, metalness: 0.52, roughness: 0.42, transparent: true, opacity: 0.9 })
    );
    floor.position.y = -0.1;
    g.add(floor);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.21, 0.017, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x6addc3, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rim.rotation.x = Math.PI / 2;
    g.add(rim);

    // horizontal grid + scale labels
    for (const val of [0, 25, 50, 75, 100]) {
      const y = (val / 100) * maxH;
      const grid = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.5, y + 0.01, -0.9), new THREE.Vector3(3.55, y + 0.01, -0.9)]),
        new THREE.LineBasicMaterial({ color: 0x8bd9c8, transparent: true, opacity: val === 0 ? 0.3 : 0.13, depthWrite: false })
      );
      g.add(grid);
      const tick = this.addLabel(`${val}`, new THREE.Vector3(-3.9, y + 0.03, -0.9), 'cl-decision-tick', { parent: g, offset: [-32, 0] });
      this.ticks.push(tick);
    }
    g.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.62, 0.03, -0.9), new THREE.Vector3(-3.62, maxH + 0.1, -0.9)]),
      new THREE.LineBasicMaterial({ color: 0xa6e6d6, transparent: true, opacity: 0.25, depthWrite: false })
    ));

    for (let i = 0; i < 4; i++) {
      const it = this.items[i];
      const x = this.xs[i];
      const hTarget = (it.score / 100) * maxH;
      const group = new THREE.Group();
      group.position.x = x;
      g.add(group);
      const mat = new THREE.MeshStandardMaterial({
        color: it.color,
        emissive: it.color,
        emissiveIntensity: 0.28,
        roughness: 0.27,
        metalness: 0.35,
        transparent: true,
        opacity: 0.95,
      });
      const bar = new THREE.Mesh(new RoundedBoxGeometry(1.02, 1, 1.02, 5, 0.1), mat);
      bar.userData.idx = i;
      group.add(bar);
      const capMat = new THREE.MeshStandardMaterial({ color: 0xeafff3, emissive: it.color, emissiveIntensity: 0.85, roughness: 0.22, metalness: 0.25 });
      const cap = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.07, 1.1, 4, 0.05), capMat);
      cap.userData.idx = i;
      group.add(cap);
      const halo = glowSprite(it.color, 1.35, 0.26);
      group.add(halo);
      const baseRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.61, 0.026, 8, 56),
        new THREE.MeshBasicMaterial({ color: it.color, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = 0.035;
      group.add(baseRing);
      const label = this.addLabel(`<b>${it.score}</b><span>${it.tag}</span>`, new THREE.Vector3(x, 0.4, 0), 'cl-decision', { parent: g });
      this.labels.push(label);
      this.bars.push({ group, bar, cap, mat, capMat, halo, baseRing, h: hTarget, x, label });
      this.pickMeshes.push(bar, cap);
    }

    this.selectRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.032, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0xffd477, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.selectRing.rotation.x = Math.PI / 2;
    this.selectRing.position.y = 0.045;
    this.selectRing.position.x = this.xs[this.selected];
    g.add(this.selectRing);

    const dust = [];
    for (let i = 0; i < 110; i++) dust.push((Math.random() - 0.5) * 12, Math.random() * 6, (Math.random() - 0.5) * 7 - 1.5);
    this.scene.add(
      new THREE.Points(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(dust, 3)),
        new THREE.PointsMaterial({ color: 0x8eded0, size: 0.027, transparent: true, opacity: 0.36, depthWrite: false })
      )
    );

    this.makeOrbit({ target: [0, 1.82, 0], position: [4.4, 5.15, 9.5], minPolar: 0.72, maxPolar: 1.38, minAz: -0.46, maxAz: 0.46 });
    this.tooltipFor = (i) => `<b>${this.items[i].score} 分 · ${this.items[i].tag}</b><span>${this.items[i].name}</span>`;
    this.selectChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-active', i === idx));
    };
    this.hoverChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-hover', i === idx));
    };
    this.selectChanged(this.selected);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    const intro = easeOutCubic(clamp(t / 1.0));
    for (let i = 0; i < 4; i++) {
      const grow = easeOutCubic(clamp((t - i * 0.1) / 0.95));
      const b = this.bars[i];
      const h = Math.max(0.02, b.h * grow);
      b.bar.scale.y = h;
      b.bar.position.set(0, h / 2, 0);
      b.cap.position.set(0, h + 0.035, 0);
      b.halo.position.set(0, h + 0.16, 0);
      b.label.anchor.set(b.x, h + 0.42, 0);
      const target = i === this.selected ? 1 : (i === this.hover ? 0.5 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      b.mat.emissiveIntensity = (0.22 + 0.68 * lv + 0.04 * Math.sin(t * 2 + i)) * intro;
      b.capMat.emissiveIntensity = (0.68 + 0.55 * lv) * intro;
      b.halo.material.opacity = (0.16 + 0.3 * lv) * intro;
      b.halo.scale.setScalar(1.35 + 0.15 * lv + 0.04 * Math.sin(t * 2 + i));
      b.baseRing.material.opacity = 0.27 + 0.33 * lv;
      b.baseRing.scale.setScalar(1 + 0.02 * Math.sin(t * 2 + i));
    }
    this.selectRing.position.x = this.xs[this.selected];
    this.selectRing.material.opacity = 0.68 + 0.2 * Math.sin(t * 2.1);
    this.selectRing.scale.setScalar(1 + 0.03 * Math.sin(t * 2.1));
  }
}

/* ------------------------------------------------------------------ */
/* 24 · Roadmap — four rising glass steps                              */
/* ------------------------------------------------------------------ */
class RoadmapStairs extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 4;
    this.steps = [
      { years: '2026–2029', stage: '专科', h: 0.62, color: 0x2d9d88, detail: '专业基础打牢，拿下证书，做第一次实习；2029 年 3 月去考试。' },
      { years: '2029–2031', stage: '本科', h: 1.4, color: 0x3dc5a7, detail: '读电气工程及其自动化，补电路和电机，进实验室，投国网河南校招。' },
      { years: '2031–2033', stage: '入职', h: 2.18, color: 0x7fd4b9, detail: '供电服务公司客户服务岗，熟悉业扩报装、工单流转、怎么跟客户说话。' },
      { years: '2033 以后', stage: '骨干', h: 2.96, color: 0xe7ad47, detail: '当班组骨干或客户经理，带新人，参与数字化的服务项目。' },
    ];
    this.levels = [0, 0, 0, 0];
  }

  build() {
    const g = new THREE.Group();
    this.group = g;
    this.scene.add(g);
    this.xs = [-2.55, -0.85, 0.85, 2.55];
    this.labels = [];
    this.stepObjs = [];
    const maxH = 2.96;
    this.maxH = maxH;

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.65, 4.8, 0.12, 72),
      new THREE.MeshStandardMaterial({ color: 0x082c27, metalness: 0.52, roughness: 0.4, transparent: true, opacity: 0.9 })
    );
    floor.position.y = -0.14;
    g.add(floor);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.55, 0.018, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0x5dd8bf, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rim.rotation.x = Math.PI / 2;
    g.add(rim);
    for (const rr of [1.5, 2.8]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(rr, 0.01, 6, 100),
        new THREE.MeshBasicMaterial({ color: 0x60c9b4, transparent: true, opacity: 0.12, depthWrite: false })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.08;
      g.add(ring);
    }

    this.pathLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3, 0, 0), new THREE.Vector3(3, 0, 0)]),
      new THREE.LineBasicMaterial({ color: 0xffcc70, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    g.add(this.pathLine);

    for (let i = 0; i < 4; i++) {
      const s = this.steps[i];
      const x = this.xs[i];
      const sg = new THREE.Group();
      sg.position.x = x;
      g.add(sg);

      const sideMat = new THREE.MeshStandardMaterial({
        color: s.color,
        emissive: s.color,
        emissiveIntensity: 0.18,
        roughness: 0.3,
        metalness: 0.4,
        transparent: true,
        opacity: 0.93,
      });
      const step = new THREE.Mesh(new RoundedBoxGeometry(1.58, 1, 1.86, 5, 0.11), sideMat);
      step.userData.idx = i;
      sg.add(step);

      const topMat = new THREE.MeshStandardMaterial({
        color: 0x124e43,
        emissive: s.color,
        emissiveIntensity: 0.28,
        roughness: 0.23,
        metalness: 0.36,
      });
      const top = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.12, 1.98, 5, 0.08), topMat);
      top.userData.idx = i;
      sg.add(top);

      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 1.7),
        new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      glow.rotation.x = -Math.PI / 2;
      sg.add(glow);

      const label = this.addLabel(`<small>${s.years}</small><strong>${s.stage}</strong>`, new THREE.Vector3(x, s.h + 0.53, 0), 'cl-step', { parent: g });
      this.labels.push(label);
      this.stepObjs.push({ sg, step, top, sideMat, topMat, glow, label, h: s.h, x, color: new THREE.Color(s.color), topBase: new THREE.Color(0x124e43) });
      this.pickMeshes.push(step, top);
      this.colors = this.colors || { gold: new THREE.Color(0xf2b54b) };
    }
    // A moving beacon that runs along the stair tops.
    this.beacon = glowSprite(0xffd179, 0.74, 0.8);
    g.add(this.beacon);
    const stars = [];
    for (let i = 0; i < 110; i++) stars.push((Math.random() - 0.5) * 12, Math.random() * 6, (Math.random() - 0.5) * 7 - 1.8);
    this.scene.add(
      new THREE.Points(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)),
        new THREE.PointsMaterial({ color: 0x8bdccc, size: 0.027, transparent: true, opacity: 0.35, depthWrite: false })
      )
    );

    this.makeOrbit({ target: [0, 1.62, 0], position: [5.1, 5.2, 10.6], minPolar: 0.72, maxPolar: 1.38, minAz: -0.48, maxAz: 0.48 });
    this.tooltipFor = (i) => `<b>${this.steps[i].years} · ${this.steps[i].stage}</b><span>${this.steps[i].detail}</span>`;
    this.selectChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-active', i === idx));
    };
    this.hoverChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-hover', i === idx));
    };
    this.selectChanged(this.selected);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-8 * dt);
    const intro = easeOutCubic(clamp(t / 0.95));
    this.group.scale.setScalar(0.94 + 0.06 * intro);
    const linePts = [];
    for (let i = 0; i < 4; i++) {
      const o = this.stepObjs[i];
      const grow = easeOutCubic(clamp((t - i * 0.11) / 0.95));
      const h = Math.max(0.03, o.h * grow);
      o.step.scale.y = h;
      o.step.position.y = h / 2;
      o.top.position.y = h + 0.06;
      o.glow.position.y = h + 0.13;
      o.label.anchor.set(o.x, h + 0.55, 0);
      const target = i === this.selected ? 1 : (i === this.hover ? 0.5 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      o.sideMat.emissiveIntensity = (0.14 + 0.42 * lv + 0.03 * Math.sin(t * 2 + i)) * intro;
      o.topMat.color.copy(o.topBase).lerp(this.colors.gold, lv * 0.9);
      o.topMat.emissive.copy(o.color).lerp(this.colors.gold, lv * 0.8);
      o.topMat.emissiveIntensity = (0.24 + 0.75 * lv) * intro;
      o.glow.material.opacity = (0.05 + 0.09 * lv) * intro;
      linePts.push(new THREE.Vector3(o.x, h + 0.2, 0.72));
    }
    this.pathLine.geometry.dispose();
    this.pathLine.geometry = new THREE.BufferGeometry().setFromPoints(linePts);
    this.pathLine.material.opacity = 0.4 + 0.32 * Math.sin(t * 1.4) + 0.1;
    const u = (Math.sin(t * 0.45) + 1) / 2;
    const interval = u * 3;
    const idx = Math.min(2, Math.floor(interval));
    const ft = interval - idx;
    const y1 = linePts[idx].y;
    const y2 = linePts[idx + 1].y;
    this.beacon.position.set(-2.55 + u * 5.1, y1 + (y2 - y1) * ft + 0.22, 0.72);
    this.beacon.material.opacity = 0.5 + 0.3 * Math.sin(t * 1.8);
  }
}

/* ------------------------------------------------------------------ */
/* 25 · Study orbit — daily study range as a two-colour torus          */
/* ------------------------------------------------------------------ */
class StudyOrbit extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 2;
    this.mode = 'min';
    this.targetMix = 0;
    this.mix = 0;
    this.hours = {
      min: { en: 1.5, ma: 1.0 },
      max: { en: 2.0, ma: 1.5 },
    };
    this.modeGroups = { min: [], max: [] };
  }

  _makeArcPair(defs, mode) {
    const group = new THREE.Group();
    const gap = 0.085;
    const available = TAU - gap;
    const total = defs.en + defs.ma;
    const spanEn = (defs.en / total) * available;
    const spanMa = (defs.ma / total) * available;
    const top = Math.PI / 2;
    const R = 1.84;
    const tube = 0.25;
    const specs = [
      { span: spanEn, rot: top - spanEn, color: 0xf0b54b, name: 'en' },
      { span: spanMa, rot: top - gap - spanEn - spanMa, color: 0x39cfb2, name: 'ma' },
    ];
    for (const sp of specs) {
      const mat = new THREE.MeshStandardMaterial({
        color: sp.color,
        emissive: sp.color,
        emissiveIntensity: 0.5,
        roughness: 0.24,
        metalness: 0.32,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 18, 130, sp.span), mat);
      mesh.rotation.z = sp.rot;
      mesh.position.z = 0.05;
      group.add(mesh);
      this.modeGroups[mode].push({ mat, base: 0.96 });
      // soft glow behind each arc
      const gm = new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const glowMesh = new THREE.Mesh(new THREE.TorusGeometry(R, tube * 1.7, 8, 130, sp.span), gm);
      glowMesh.rotation.z = sp.rot;
      glowMesh.position.z = 0.02;
      group.add(glowMesh);
      this.modeGroups[mode].push({ mat: gm, base: 0.15, glow: true });
      // rounded caps
      for (const a of [sp.rot, sp.rot + sp.span]) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(tube * 1.01, 18, 12), mat);
        cap.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.05);
        group.add(cap);
      }
      if (mode === 'min') {
        const mid = sp.rot + sp.span / 2;
        const btn = new THREE.Vector3(Math.cos(mid) * (R + 0.35), Math.sin(mid) * (R + 0.35), 0.06);
        if (sp.name === 'en') this._minEnAnchor = btn; else this._minMaAnchor = btn;
      } else {
        const mid = sp.rot + sp.span / 2;
        const btn = new THREE.Vector3(Math.cos(mid) * (R + 0.35), Math.sin(mid) * (R + 0.35), 0.06);
        if (sp.name === 'en') this._maxEnAnchor = btn; else this._maxMaAnchor = btn;
      }
    }
    return group;
  }

  build() {
    this.camera.fov = 35;
    this.camera.updateProjectionMatrix();
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.makeOrbit({ target: [0, 0, 0], position: [0, 2.45, 8.35], minPolar: 0.8, maxPolar: 1.36, minAz: -0.5, maxAz: 0.5 });

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.75, 72),
      new THREE.MeshBasicMaterial({ color: 0x0a342d, transparent: true, opacity: 0.55, depthWrite: false })
    );
    floor.position.z = -0.45;
    this.group.add(floor);
    const scaleRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.62, 0.007, 4, 140),
      new THREE.MeshBasicMaterial({ color: 0x7bd7c3, transparent: true, opacity: 0.24, depthWrite: false })
    );
    this.group.add(scaleRing);
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * TAU;
      const major = k % 6 === 0;
      const r1 = major ? 2.52 : 2.56;
      const tick = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * r1, Math.sin(a) * r1, -0.04), new THREE.Vector3(Math.cos(a) * 2.66, Math.sin(a) * 2.66, -0.04)]),
        new THREE.LineBasicMaterial({ color: 0x9de4d2, transparent: true, opacity: major ? 0.42 : 0.2, depthWrite: false })
      );
      this.group.add(tick);
    }
    this.group.add(this._makeArcPair(this.hours.min, 'min'));
    this.group.add(this._makeArcPair(this.hours.max, 'max'));

    this.centerLabel = this.addLabel('', new THREE.Vector3(0, 0, 0.42), 'cl-study-center', { parent: this.group });
    this.enLabel = this.addLabel('<span>英语</span><b>1.5–2.0 h</b>', new THREE.Vector3(0, 0, 0.3), 'cl-study-side en', { parent: this.group });
    this.maLabel = this.addLabel('<span>数学</span><b>1.0–1.5 h</b>', new THREE.Vector3(0, 0, 0.3), 'cl-study-side ma', { parent: this.group });

    this.sparkles = [];
    for (let i = 0; i < 3; i++) {
      const sp = glowSprite(i === 0 ? 0xf3bd60 : 0x77f1d0, 0.55, 0.6);
      this.scene.add(sp);
      this.sparkles.push(sp);
    }
    this._applyModeLabels('min');
    this.selectChanged = null;
  }

  _applyModeLabels(mode) {
    if (!this.centerLabel) return;
    const defs = this.hours[mode];
    const total = defs.en + defs.ma;
    const pctEn = Math.round((defs.en / total) * 100);
    const pctMa = 100 - pctEn;
    this.centerLabel.el.innerHTML = `<b>${total.toFixed(1)}<small>h</small></b><span>每日投入 · ${mode === 'min' ? '下限' : '上限'}</span>`;
    this.enLabel.el.querySelector('b').textContent = `${pctEn}%`;
    this.maLabel.el.querySelector('b').textContent = `${pctMa}%`;
  }

  setMode(mode) {
    if (!this.hours[mode]) return;
    this.mode = mode;
    this.targetMix = mode === 'max' ? 1 : 0;
    this._applyModeLabels(mode);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    this.mix += (this.targetMix - this.mix) * a;
    const intro = easeOutCubic(clamp(t / 0.9));
    this.group.scale.setScalar(0.92 + 0.08 * intro);
    const minOp = 1 - this.mix;
    const maxOp = this.mix;
    for (const m of this.modeGroups.min) m.mat.opacity = m.base * minOp * (0.35 + 0.65 * intro);
    for (const m of this.modeGroups.max) m.mat.opacity = m.base * maxOp * (0.35 + 0.65 * intro);
    for (const m of this.modeGroups.min) if (m.glow) m.mat.opacity = m.base * minOp * intro;
    for (const m of this.modeGroups.max) if (m.glow) m.mat.opacity = m.base * maxOp * intro;
    this.enLabel.anchor.copy(this._minEnAnchor).lerp(this._maxEnAnchor, this.mix);
    this.maLabel.anchor.copy(this._minMaAnchor).lerp(this._maxMaAnchor, this.mix);
    this.enLabel.el.style.opacity = String(0.75 + 0.25 * intro);
    this.maLabel.el.style.opacity = String(0.75 + 0.25 * intro);
    this.sparkles.forEach((sp, i) => {
      const ang = t * (0.18 + i * 0.07) + i * 2.1;
      sp.position.set(Math.cos(ang) * 2.28, Math.sin(ang) * 2.28, 0.6 + i * 0.1);
      sp.material.opacity = 0.25 + 0.3 * Math.sin(t * 1.3 + i);
    });
  }
}

/* ------------------------------------------------------------------ */
/* 33 · Review cadence — concentric orbits with running beads           */
/* ------------------------------------------------------------------ */
class CadenceOrbit extends BaseChart {
  constructor(canvas, host, opts = {}) {
    super(canvas, host, opts);
    this.count = 4;
    this.rings = [
      { name: '每月', sub: '小复盘', r: 1.16, color: 0xf0b54b, speed: 1.3, detail: '翻翻模考分、错题本、时间账，想下个月哪科要加、哪科要减。' },
      { name: '每学期', sub: '中检查', r: 1.94, color: 0x42d1b5, speed: 0.85, detail: '对一遍证书和实习进度，更新简历，看看节奏要不要调。' },
      { name: '每学年', sub: '大调整', r: 2.72, color: 0x83bad0, speed: 0.52, detail: '重新想目标城市和岗位，确认首选还站不站得住。' },
      { name: '有变化', sub: '随时调', r: 3.5, color: 0xd98a5c, speed: 1.9, detail: '政策变了、身体出状况、家里有事，立刻用备选。' },
    ];
    this.levels = [0, 0, 0, 0];
  }

  build() {
    this.camera.fov = 36;
    this.camera.updateProjectionMatrix();
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.ringObjs = [];
    this.labels = [];
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.15, 72),
      new THREE.MeshBasicMaterial({ color: 0x071f1b, transparent: true, opacity: 0.55, depthWrite: false })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.13;
    this.group.add(floor);
    const baseRim = new THREE.Mesh(
      new THREE.TorusGeometry(4.02, 0.014, 6, 128),
      new THREE.MeshBasicMaterial({ color: 0x66d7bf, transparent: true, opacity: 0.22, depthWrite: false })
    );
    baseRim.rotation.x = Math.PI / 2;
    baseRim.position.y = -0.1;
    this.group.add(baseRim);

    for (let i = 0; i < 4; i++) {
      const r = this.rings[i];
      const mat = new THREE.MeshBasicMaterial({ color: r.color, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r.r, 0.025, 8, 160), mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0;
      this.group.add(ring);
      const glowMat = new THREE.MeshBasicMaterial({ color: r.color, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const glow = new THREE.Mesh(new THREE.TorusGeometry(r.r, 0.075, 8, 160), glowMat);
      glow.rotation.x = Math.PI / 2;
      this.group.add(glow);
      const hitMat = new THREE.MeshBasicMaterial({ color: r.color, transparent: true, opacity: 0.007, depthWrite: false, side: THREE.DoubleSide });
      const hit = new THREE.Mesh(new THREE.TorusGeometry(r.r, 0.19, 4, 80), hitMat);
      hit.rotation.x = Math.PI / 2;
      hit.userData.idx = i;
      this.group.add(hit);
      this.pickMeshes.push(hit);

      const dotMat = new THREE.MeshBasicMaterial({ color: 0xfff3d2, toneMapped: false });
      const dot = new THREE.Mesh(new THREE.SphereGeometry(i === 3 ? 0.11 : 0.085, 16, 10), dotMat);
      const halo = glowSprite(r.color, 0.75, 0.8);
      this.group.add(dot, halo);
      const label = this.addLabel(`<span>${r.name}</span>`, new THREE.Vector3(-r.r * 0.707, 0.08, -r.r * 0.707), 'cl-cadence', { parent: this.group });
      this.labels.push(label);
      this.ringObjs.push({ ring, mat, glow, glowMat, hit, dot, halo, r, phase: i * 1.25 });
    }
    // central pulse — the "随时" trigger sits at the centre
    this.coreMat = new THREE.MeshStandardMaterial({ color: 0xf2b54b, emissive: 0xf2b54b, emissiveIntensity: 0.8, roughness: 0.22, metalness: 0.35 });
    this.core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), this.coreMat);
    this.core.position.y = 0.2;
    this.group.add(this.core);
    this.coreHalo = glowSprite(0xf2bb62, 1.15, 0.55);
    this.coreHalo.position.y = 0.2;
    this.group.add(this.coreHalo);
    const axis = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -0.05, 0), new THREE.Vector3(0, 0.65, 0)]),
      new THREE.LineBasicMaterial({ color: 0xffd379, transparent: true, opacity: 0.4, depthWrite: false })
    );
    this.group.add(axis);

    const stars = [];
    for (let i = 0; i < 90; i++) stars.push((Math.random() - 0.5) * 11, (Math.random() - 0.5) * 4 + 1, (Math.random() - 0.5) * 6 - 1);
    this.scene.add(
      new THREE.Points(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)),
        new THREE.PointsMaterial({ color: 0x8bded0, size: 0.025, transparent: true, opacity: 0.35, depthWrite: false })
      )
    );

    this.makeOrbit({ target: [0, 0, 0], position: [0, 5.8, 10.9], minPolar: 0.74, maxPolar: 1.28, minAz: -Infinity, maxAz: Infinity, autoRotate: true, speed: 0.25 });
    this.tooltipFor = (i) => `<b>${this.rings[i].name} · ${this.rings[i].sub}</b><span>${this.rings[i].detail}</span>`;
    this.selectChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-active', i === idx));
    };
    this.hoverChanged = (idx) => {
      this.labels.forEach((l, i) => l.el.classList.toggle('is-hover', i === idx));
    };
    this.selectChanged(this.selected);
  }

  update(t, dt) {
    const a = 1 - Math.exp(-9 * dt);
    const intro = easeOutCubic(clamp(t / 0.9));
    this.group.scale.setScalar(0.92 + 0.08 * intro);
    for (let i = 0; i < 4; i++) {
      const target = i === this.selected ? 1 : (i === this.hover ? 0.55 : 0);
      this.levels[i] += (target - this.levels[i]) * a;
      const lv = this.levels[i];
      const o = this.ringObjs[i];
      o.mat.opacity = (0.24 + 0.54 * lv) * intro;
      o.glowMat.opacity = (0.04 + 0.25 * lv) * intro;
      const ang = t * 0.36 * o.r.speed + o.phase;
      const px = Math.cos(ang) * o.r.r;
      const pz = Math.sin(ang) * o.r.r;
      o.dot.position.set(px, 0.1, pz);
      o.halo.position.set(px, 0.13, pz);
      o.dot.scale.setScalar(1 + 0.15 * lv + 0.05 * Math.sin(t * 3 + i));
      o.halo.scale.setScalar(0.75 + 0.23 * lv + 0.06 * Math.sin(t * 2.4 + i));
      o.halo.material.opacity = 0.45 + 0.35 * lv;
    }
    const pulse = 1 + 0.08 * Math.sin(t * 2.2);
    this.core.scale.setScalar(pulse);
    this.core.rotation.y = t * 0.45;
    this.core.rotation.x = t * 0.22;
    this.coreMat.emissiveIntensity = 0.65 + 0.25 * Math.sin(t * 2.2);
    this.coreHalo.scale.setScalar(1.15 + 0.14 * Math.sin(t * 2.2));
    this.coreHalo.material.opacity = 0.42 + 0.2 * Math.sin(t * 2.2);
  }
}

export const CHART_TYPES = {
  energyField: EnergyField,
  foundation: FoundationChart,
  rainbow: RainbowChart,
  holland: HollandChart,
  industryOrbit: IndustryOrbit,
  familyTree: FamilyTreeChart,
  swot: SwotBoard,
  decision: DecisionBars,
  roadmap: RoadmapStairs,
  study: StudyOrbit,
  cadence: CadenceOrbit,
};

/* ------------------------------------------------------------------ */
/* Manager                                                             */
/* ------------------------------------------------------------------ */
const charts = [];
let rafId = 0;
let lastFrame = 0;

export function mountChart(canvas, type, opts = {}) {
  const Ctor = CHART_TYPES[type];
  if (!Ctor) {
    console.warn('[charts] unknown chart type:', type);
    return null;
  }
  const host = canvas.closest('.vizz, .cover-field') || canvas.parentElement;
  try {
    const chart = new Ctor(canvas, host, opts);
    chart.type = type;
    chart.host = host;
    charts.push(chart);
    return chart;
  } catch (err) {
    console.warn('[charts] failed to mount', type, err);
    host?.classList.add('no-webgl');
    if (host && !host.querySelector('.vizz-fallback')) {
      const fallback = document.createElement('div');
      fallback.className = 'vizz-fallback';
      fallback.innerHTML = '3D 视图暂不可用<br><span>本页文字已完整呈现全部内容</span>';
      host.appendChild(fallback);
    }
    return null;
  }
}

export function activateChart(chart) {
  if (!chart) return;
  try {
    chart.activate();
  } catch (err) {
    console.warn('[charts] failed to activate', chart.type, err);
    chart.host?.classList.add('no-webgl');
    if (chart.host && !chart.host.querySelector('.vizz-fallback')) {
      const fallback = document.createElement('div');
      fallback.className = 'vizz-fallback';
      fallback.innerHTML = '3D 视图暂不可用<br><span>本页文字已完整呈现全部内容</span>';
      chart.host.appendChild(fallback);
    }
  }
}

export function deactivateChart(chart) {
  chart?.deactivate?.();
}

export function startChartLoop() {
  if (rafId) return;
  const loop = (now) => {
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
    lastFrame = now;
    for (const chart of charts) {
      if (chart.active) chart.tick(now, dt);
    }
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
}

export function getCharts() {
  return charts;
}
