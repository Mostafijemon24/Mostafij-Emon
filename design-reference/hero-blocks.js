(function () {
  if (customElements.get('hero-blocks')) return;
  const PAL = { ivory: 0xfdfbf6, beige: 0xe4ddd0, terra: 0x3cc29a, teal: 0x2c3566, ink: 0x0d152c };
  // 5x5 module field: letter = colour, number = height
  const MAP = [
    ['i1', 'b2', 'i1', 't3', 'i1'],
    ['b1', 'r4', 'i2', 'b1', 'i1'],
    ['i2', 'i1', 'k5', 'i2', 'r2'],
    ['t2', 'b1', 'i2', 'r3', 'b1'],
    ['i1', 'i1', 'b2', 'i1', 't1'],
  ];
  const C = { i: 'ivory', b: 'beige', r: 'terra', t: 'teal', k: 'ink' };
  class HeroBlocks extends HTMLElement {
    connectedCallback() {
      this.style.display = 'block';
      this.style.position = this.style.position || 'relative';
      this._dead = false;
      this.init();
    }
    disconnectedCallback() {
      this._dead = true;
      cancelAnimationFrame(this._raf);
      this._ro && this._ro.disconnect();
      this._io && this._io.disconnect();
      window.removeEventListener('pointermove', this._pm);
      if (this._r) { this._r.dispose(); this._r.domElement.remove(); }
    }
    fallback() {
      const f = document.createElement('div');
      f.style.cssText = 'position:absolute;inset:12%;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;transform:rotateX(55deg) rotateZ(-40deg);transform-style:preserve-3d';
      MAP.flat().forEach((c) => {
        const d = document.createElement('div');
        const col = { i: '#FDFBF6', b: '#E4DDD0', r: '#3CC29A', t: '#2C3566', k: '#0D152C' }[c[0]];
        d.style.cssText = `aspect-ratio:1;border-radius:6px;background:${col};box-shadow:0 ${+c[1] * 6}px 0 rgba(28,26,23,0.18)`;
        f.appendChild(d);
      });
      this.appendChild(f);
    }
    async init() {
      let T, r;
      try {
        const tc = document.createElement('canvas');
        if (!(tc.getContext('webgl2') || tc.getContext('webgl'))) throw 0;
        T = await import('https://esm.sh/three@0.160.0');
        if (this._dead) return;
        r = new T.WebGLRenderer({ antialias: true, alpha: true });
      } catch (e) { if (!this._dead) this.fallback(); return; }
      let RB = null, RE = null;
      try { RB = (await import('https://esm.sh/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js')).RoundedBoxGeometry; } catch (e) {}
      try { RE = (await import('https://esm.sh/three@0.160.0/examples/jsm/environments/RoomEnvironment.js')).RoomEnvironment; } catch (e) {}
      if (this._dead) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      r.setPixelRatio(Math.min(devicePixelRatio, 2));
      r.outputColorSpace = T.SRGBColorSpace;
      r.toneMapping = T.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.0;
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFSoftShadowMap;
      r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y';
      this.appendChild(r.domElement);
      this._r = r;

      const scene = new T.Scene();
      if (RE) { const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RE(), 0.04).texture; }
      const cam = new T.PerspectiveCamera(28, 1, 0.1, 100);
      cam.position.set(9.5, 9, 11);
      cam.lookAt(0, 0.6, 0);

      scene.add(new T.HemisphereLight(0xfff8ee, 0xd8ccb8, RE ? 0.6 : 1.4));
      const sun = new T.DirectionalLight(0xfff3e2, 2.2);
      sun.position.set(-6, 12, 5);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
      sun.shadow.radius = 6;
      sun.shadow.bias = -0.0005;
      scene.add(sun);

      const ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.16 }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      const group = new T.Group();
      scene.add(group);
      const mats = {};
      Object.entries(PAL).forEach(([k, c]) => {
        mats[k] = new T.MeshPhysicalMaterial({ color: c, roughness: k === 'ink' ? 0.35 : 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, metalness: 0 });
      });
      const geo = RB ? new RB(1, 1, 1, 4, 0.14) : new T.BoxGeometry(1, 1, 1);
      geo.translate(0, 0.5, 0);
      const S = 1.18, blocks = [];
      MAP.forEach((row, z) => row.forEach((cell, x) => {
        const m = new T.Mesh(geo, mats[C[cell[0]]]);
        const h = +cell[1] * 0.42;
        m.position.set((x - 2) * S, 0, (z - 2) * S);
        m.scale.set(1, h, 1);
        m.castShadow = m.receiveShadow = true;
        m.userData = { h, cur: h, x, z };
        group.add(m); blocks.push(m);
      }));

      const ray = new T.Raycaster(), ndc = new T.Vector2(9, 9), hit = new T.Vector3();
      const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
      let mx = 0, my = 0, tx = 0, ty = 0, inside = false;
      this._pm = (e) => {
        const b = this.getBoundingClientRect();
        ndc.x = ((e.clientX - b.left) / b.width) * 2 - 1;
        ndc.y = -((e.clientY - b.top) / b.height) * 2 + 1;
        inside = Math.abs(ndc.x) <= 1.1 && Math.abs(ndc.y) <= 1.1;
        tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5);
        if (reduce) frame(0);
      };
      window.addEventListener('pointermove', this._pm, { passive: true });

      const resize = () => {
        const w = this.clientWidth || 1, h = this.clientHeight || 1;
        r.setSize(w, h, false); cam.aspect = w / h;
        cam.fov = w / h < 0.9 ? 36 : 28;
        cam.updateProjectionMatrix();
        if (reduce) frame(0);
      };
      this._ro = new ResizeObserver(resize); this._ro.observe(this);

      const local = new T.Vector3();
      const frame = (t) => {
        mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
        const bb = this.getBoundingClientRect(); const sp = Math.min(1, Math.max(0, (innerHeight - bb.top) / (innerHeight + bb.height)));
        group.rotation.y = -0.6 + mx * 0.5 + sp * 0.9;
        let target = null;
        if (inside) {
          ray.setFromCamera(ndc, cam);
          if (ray.ray.intersectPlane(plane, hit)) { target = group.worldToLocal(local.copy(hit)); }
        }
        blocks.forEach((m) => {
          const d = m.userData;
          let lift = reduce ? 0 : Math.sin(t * 1.3 + d.x * 0.7 + d.z * 0.5) * 0.08;
          if (target) {
            const dist = Math.hypot(m.position.x - target.x, m.position.z - target.z);
            lift += Math.max(0, 1 - dist / 2.4) * 1.1;
          }
          lift += Math.sin(sp * Math.PI) * ((d.x + d.z) % 3) * 0.25;
          d.cur += (d.h + lift - d.cur) * 0.12;
          m.scale.y = Math.max(0.08, d.cur);
        });
        r.render(scene, cam);
      };
      resize();
      let visible = true;
      const clock = new T.Clock();
      const loop = () => {
        cancelAnimationFrame(this._raf);
        if (this._dead || !visible) return;
        frame(clock.getElapsedTime());
        this._raf = requestAnimationFrame(loop);
      };
      this._io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) loop(); });
      this._io.observe(this);
      if (reduce) frame(0); else loop();
    }
  }
  customElements.define('hero-blocks', HeroBlocks);
})();
