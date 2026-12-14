// Port of the prototype's site-fx.js: scroll progress bar, [data-reveal] fade-ups, [data-count]
// counters, [data-parallax], the cursor ring and [data-magnetic] buttons. Everything here is
// progressive enhancement — content is fully visible without it, and it switches off under
// prefers-reduced-motion.
const NAVY = '#0D152C';
const TEAL = '#17896A';
const EASE = 'cubic-bezier(.2,.7,.2,1)';

let started = false;

export function startSiteFx(): void {
    if (started || typeof window === 'undefined') return;
    started = true;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const bar = document.createElement('div');
    bar.setAttribute('aria-hidden', 'true');
    bar.style.cssText =
        'position:fixed;top:0;left:0;right:0;height:2px;background:#3CC29A;transform-origin:0 50%;transform:scaleX(0);z-index:300;pointer-events:none';

    const io = reduce
        ? null
        : new IntersectionObserver(
              (entries) =>
                  entries.forEach((entry) => {
                      if (!entry.isIntersecting) return;
                      const el = entry.target as HTMLElement;
                      const delay = +(el.getAttribute('data-delay') || 0);
                      el.style.opacity = '1';
                      el.style.transform = 'none';
                      io!.unobserve(el);
                      // Hand the element back to its stylesheet once revealed, so hover
                      // transforms and transitions defined in CSS work again.
                      setTimeout(() => {
                          el.style.opacity = '';
                          el.style.transform = '';
                          el.style.transition = '';
                      }, 850 + delay);
                  }),
              { rootMargin: '0px 0px -6% 0px' },
          );

    const counters = new IntersectionObserver((entries) =>
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            counters.unobserve(entry.target);
            const el = entry.target as HTMLElement;
            const to = +(el.getAttribute('data-count') || 0);
            const t0 = performance.now();
            const step = (t: number) => {
                const p = Math.min(1, (t - t0) / 1400);
                el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString();
                if (p < 1) requestAnimationFrame(step);
            };
            if (reduce) el.textContent = to.toLocaleString();
            else requestAnimationFrame(step);
        }),
    );

    const scan = () => {
        if (!bar.isConnected && document.body) document.body.appendChild(bar);
        document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-rv])').forEach((el) => {
            el.setAttribute('data-rv', '1');
            if (!io) return;
            const delay = +(el.getAttribute('data-delay') || 0);
            el.style.opacity = '0';
            el.style.transform = 'translateY(24px)';
            el.style.transition = `opacity .8s ${EASE} ${delay}ms, transform .8s ${EASE} ${delay}ms, box-shadow .35s ease`;
            io.observe(el);
        });
        document.querySelectorAll<HTMLElement>('[data-count]:not([data-cv])').forEach((el) => {
            el.setAttribute('data-cv', '1');
            counters.observe(el);
        });
    };

    let pending = false;
    new MutationObserver(() => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
            pending = false;
            scan();
        });
    }).observe(document.documentElement, { childList: true, subtree: true });
    scan();

    addEventListener(
        'scroll',
        () => {
            const max = document.documentElement.scrollHeight - innerHeight;
            bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
            if (reduce) return;
            document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.bottom < 0 || r.top > innerHeight) return;
                const factor = +(el.getAttribute('data-parallax') || 0) || 0.08;
                el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -factor}px,0)`;
            });
        },
        { passive: true },
    );

    if (!matchMedia('(pointer: fine)').matches || reduce) return;

    let x = -100;
    let y = -100;
    let cx = -100;
    let cy = -100;
    let magnet: HTMLElement | null = null;
    let label = '';

    const ring = document.createElement('div');
    ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = `position:fixed;left:0;top:0;z-index:301;pointer-events:none;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:1.5px solid ${NAVY};display:grid;place-items:center;font:500 11px Lexend,sans-serif;letter-spacing:0.04em;color:#fff;transition:width .25s,height .25s,margin .25s,background .25s,border-color .25s`;

    const loop = () => {
        if (!ring.isConnected && document.body) document.body.appendChild(ring);
        cx += (x - cx) * 0.2;
        cy += (y - cy) * 0.2;
        ring.style.transform = `translate3d(${cx}px,${cy}px,0)`;
        requestAnimationFrame(loop);
    };
    loop();

    addEventListener(
        'mousemove',
        (e) => {
            x = e.clientX;
            y = e.clientY;
            const target = e.target instanceof Element ? e.target : null;
            const labelled = target?.closest('[data-cursor]');
            const next = labelled ? labelled.getAttribute('data-cursor') || '' : '';
            ring.style.opacity = target?.closest('[data-no-cursor]') ? '0' : '1';
            if (next !== label) {
                label = next;
                ring.textContent = next;
                Object.assign(
                    ring.style,
                    next
                        ? { width: '68px', height: '68px', margin: '-34px 0 0 -34px', background: TEAL, borderColor: TEAL }
                        : { width: '30px', height: '30px', margin: '-15px 0 0 -15px', background: 'transparent', borderColor: NAVY },
                );
            }
            const m = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
            if (magnet && magnet !== m) {
                magnet.style.transform = '';
                magnet = null;
            }
            if (m) {
                const r = m.getBoundingClientRect();
                m.style.transform = `translate(${(x - r.left - r.width / 2) * 0.18}px,${(y - r.top - r.height / 2) * 0.25}px)`;
                magnet = m;
            }
        },
        { passive: true },
    );
}
