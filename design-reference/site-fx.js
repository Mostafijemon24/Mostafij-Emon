(function () {
  if (window.__siteFx) return; window.__siteFx = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAVY = '#0D152C', TEAL = '#17896A';
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;height:2px;background:#3CC29A;transform-origin:0 50%;transform:scaleX(0);z-index:300;pointer-events:none';
  const io = reduce ? null : new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return; en.target.style.opacity = '1'; en.target.style.transform = 'none'; io.unobserve(en.target);
  }), { rootMargin: '0px 0px -6% 0px' });
  const cio = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return; cio.unobserve(en.target);
    const el = en.target, to = +el.getAttribute('data-count'), t0 = performance.now();
    const st = (t) => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(st); };
    reduce ? (el.textContent = to.toLocaleString()) : requestAnimationFrame(st);
  }));
  const scan = () => {
    if (!bar.isConnected && document.body) document.body.appendChild(bar);
    document.querySelectorAll('[data-reveal]:not([data-rv])').forEach((el) => {
      el.setAttribute('data-rv', '1'); if (!io) return;
      const d = +(el.getAttribute('data-delay') || 0);
      el.style.opacity = '0'; el.style.transform = 'translateY(24px)';
      el.style.transition = `opacity .8s cubic-bezier(.2,.7,.2,1) ${d}ms, transform .8s cubic-bezier(.2,.7,.2,1) ${d}ms, box-shadow .35s ease`;
      io.observe(el);
    });
    document.querySelectorAll('[data-count]:not([data-cv])').forEach((el) => { el.setAttribute('data-cv', '1'); cio.observe(el); });
  };
  let pending = false;
  new MutationObserver(() => { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; scan(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan); scan();
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -(+el.getAttribute('data-parallax') || 0.08)}px,0)`;
    });
  }, { passive: true });
  if (!matchMedia('(pointer: fine)').matches || reduce) return;
  let x = -100, y = -100, cx = -100, cy = -100, mag = null, txt = '';
  const c = document.createElement('div');
  c.style.cssText = `position:fixed;left:0;top:0;z-index:301;pointer-events:none;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:1.5px solid ${NAVY};display:grid;place-items:center;font:500 11px Lexend,sans-serif;letter-spacing:0.04em;color:#fff;transition:width .25s,height .25s,margin .25s,background .25s,border-color .25s`;
  const loop = () => { if (!c.isConnected && document.body) document.body.appendChild(c); cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); };
  loop();
  addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    const t = e.target && e.target.closest ? e.target : null;
    const lab = t && t.closest('[data-cursor]'); const nt = lab ? lab.getAttribute('data-cursor') : '';
    c.style.opacity = t && t.closest('[data-no-cursor]') ? '0' : '1';
    if (nt !== txt) {
      txt = nt; c.textContent = nt;
      Object.assign(c.style, nt ? { width: '68px', height: '68px', margin: '-34px 0 0 -34px', background: TEAL, borderColor: TEAL } : { width: '30px', height: '30px', margin: '-15px 0 0 -15px', background: 'transparent', borderColor: NAVY });
    }
    const m = t && t.closest('[data-magnetic]');
    if (mag && mag !== m) { mag.style.transform = ''; mag = null; }
    if (m) { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(x - r.left - r.width / 2) * 0.18}px,${(y - r.top - r.height / 2) * 0.25}px)`; mag = m; }
  }, { passive: true });
})();
