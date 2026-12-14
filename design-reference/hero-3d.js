(function () {
  if (customElements.get('hero-orb')) return;
  class HeroOrb extends HTMLElement {
    connectedCallback() {
      this.style.display = 'block';
      this.style.position = this.style.position || 'relative';
      this.style.width = this.style.width || '100%';
      this.style.height = this.style.height || '100%';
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
    async init() {
      let THREE, r;
      try {
        const tc = document.createElement('canvas');
        if (!(tc.getContext('webgl2') || tc.getContext('webgl'))) throw new Error('no webgl');
        THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
        if (this._dead) return;
        r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch (err) {
        if (this._dead) return;
        const f = document.createElement('div');
        f.style.cssText = 'position:absolute;inset:0;background:radial-gradient(28% 38% at 72% 48%,rgba(196,206,221,0.22),rgba(79,224,196,0.10) 45%,transparent 70%)';
        this.appendChild(f);
        return;
      }
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      r.setPixelRatio(Math.min(devicePixelRatio, 2));
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.05;
      r.outputColorSpace = THREE.SRGBColorSpace;
      r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
      this.appendChild(r.domElement);
      this._r = r;

      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      cam.position.set(0, 0, 10);

      // studio environment built from emissive panels -> metallic reflections
      const pm = new THREE.PMREMGenerator(r);
      const env = new THREE.Scene();
      env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x04060b, side: THREE.BackSide })));
      const panel = (c, x, y, z, w, h) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
        m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
      };
      panel(0xffffff, 0, 10, 2, 12, 6);
      panel(0x4fe0c4, -10, 1, 3, 4, 14);
      panel(0x5b8cff, 10, -2, -3, 3, 12);
      panel(0xdfe6f2, 4, 3, 10, 8, 2);
      panel(0x26304a, 0, -10, 0, 20, 20);
      scene.environment = pm.fromScene(env, 0.03).texture;

      const group = new THREE.Group();
      scene.add(group);

      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.35, 0.42, 360, 56, 2, 3),
        new THREE.MeshPhysicalMaterial({ color: 0xc4cedd, metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 })
      );
      group.add(knot);

      const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbff5ea, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.8, ior: 1.45, transparent: true, opacity: 0.95 });
      const floats = [
        [new THREE.IcosahedronGeometry(0.42, 0), [-2.5, 1.5, 0.6]],
        [new THREE.SphereGeometry(0.3, 48, 48), [2.3, -1.6, 1.0]],
        [new THREE.OctahedronGeometry(0.34, 0), [2.1, 1.9, -0.6]],
        [new THREE.TorusGeometry(0.32, 0.1, 24, 64), [-2.2, -1.8, 0.4]],
      ].map(([g, p], i) => {
        const m = new THREE.Mesh(g, i === 1 ? new THREE.MeshPhysicalMaterial({ color: 0xd9e0ea, metalness: 1, roughness: 0.2 }) : glassMat);
        m.position.set(...p); m.userData.base = p.slice(); group.add(m); return m;
      });

      const N = 700, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const rr = 3.2 + Math.random() * 5, t = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = rr * Math.sin(ph) * Math.cos(t);
        pos[i * 3 + 1] = rr * Math.sin(ph) * Math.sin(t) * 0.7;
        pos[i * 3 + 2] = rr * Math.cos(ph) - 2;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x8fefdc, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
      scene.add(pts);

      const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 4, 5); scene.add(key);

      let tx = 0, ty = 0, mx = 0, my = 0;
      this._pm = (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; };
      window.addEventListener('pointermove', this._pm, { passive: true });

      const resize = () => {
        const w = this.clientWidth || 1, h = this.clientHeight || 1;
        r.setSize(w, h, false);
        cam.aspect = w / h; cam.updateProjectionMatrix();
        const wide = w > 900;
        group.position.set(wide ? 2.3 : 0, wide ? 0 : 1.1, 0);
        group.scale.setScalar(wide ? 1 : Math.max(0.62, w / 900));
      };
      this._ro = new ResizeObserver(resize); this._ro.observe(this); resize();

      let visible = true;
      this._io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) loop(); });
      this._io.observe(this);

      const clock = new THREE.Clock();
      const frame = () => {
        const t = clock.getElapsedTime();
        mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
        knot.rotation.y = t * 0.18 + mx * 0.5;
        knot.rotation.x = 0.35 + my * 0.35;
        floats.forEach((m, i) => {
          const b = m.userData.base;
          m.position.y = b[1] + Math.sin(t * 0.8 + i * 1.7) * 0.18;
          m.rotation.x = t * (0.3 + i * 0.07); m.rotation.y = t * 0.25;
        });
        pts.rotation.y = t * 0.02 + mx * 0.08;
        pts.rotation.x = my * 0.05;
        r.render(scene, cam);
      };
      const loop = () => {
        cancelAnimationFrame(this._raf);
        if (this._dead || !visible) return;
        frame();
        this._raf = requestAnimationFrame(loop);
      };
      if (reduce) frame(); else loop();
    }
  }
  customElements.define('hero-orb', HeroOrb);
})();
