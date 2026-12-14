import { useEffect, useRef } from 'react';

type Point = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };

/**
 * exp. 02 — a grid of points that repel from the cursor and spring back home.
 * Skips frames while off-screen; under prefers-reduced-motion it draws the resting grid once and
 * never animates.
 */
export default function DotField() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const cv = ref.current;
        const ctx = cv?.getContext('2d');
        if (!cv || !ctx) return;

        const pts: Point[] = [];
        let W = 0;
        let H = 0;
        let mx = -999;
        let my = -999;
        let raf = 0;

        const build = (width: number, height: number) => {
            W = width;
            H = height;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            cv.width = W * dpr;
            cv.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            pts.length = 0;
            for (let y = 11; y < H; y += 22)
                for (let x = 11; x < W; x += 22) pts.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
        };

        const draw = (animate: boolean) => {
            ctx.clearRect(0, 0, W, H);
            for (const p of pts) {
                if (animate) {
                    const dx = p.x - mx;
                    const dy = p.y - my;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 9000) {
                        const f = ((9000 - d2) / 9000) * 2.4;
                        const d = Math.sqrt(d2) || 1;
                        p.vx += (dx / d) * f;
                        p.vy += (dy / d) * f;
                    }
                    p.vx += (p.hx - p.x) * 0.06;
                    p.vy += (p.hy - p.y) * 0.06;
                    p.vx *= 0.82;
                    p.vy *= 0.82;
                    p.x += p.vx;
                    p.y += p.vy;
                }
                const disp = Math.min(1, Math.hypot(p.x - p.hx, p.y - p.hy) / 24);
                ctx.fillStyle = disp > 0.15 ? `rgba(242,201,76,${0.6 + disp * 0.4})` : 'rgba(255,255,255,0.45)';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.5 + disp * 2.2, 0, 6.283);
                ctx.fill();
            }
        };

        const frame = (animate: boolean) => {
            const b = cv.getBoundingClientRect();
            if (b.bottom < 0 || b.top > window.innerHeight || !b.width) return;
            if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) build(b.width, b.height);
            draw(animate);
        };

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Static grid only; redrawn when the card is resized.
            const still = () => frame(false);
            still();
            window.addEventListener('resize', still);
            return () => window.removeEventListener('resize', still);
        }

        const onMove = (e: MouseEvent) => {
            const b = cv.getBoundingClientRect();
            mx = e.clientX - b.left;
            my = e.clientY - b.top;
        };
        const onLeave = () => {
            mx = my = -999;
        };
        const loop = () => {
            raf = requestAnimationFrame(loop);
            frame(true);
        };

        cv.addEventListener('mousemove', onMove);
        cv.addEventListener('mouseleave', onLeave);
        loop();
        return () => {
            cancelAnimationFrame(raf);
            cv.removeEventListener('mousemove', onMove);
            cv.removeEventListener('mouseleave', onLeave);
        };
    }, []);

    return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
