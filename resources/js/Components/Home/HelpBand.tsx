import { Ic } from '@/Components/Site/Ic';
import { MouseEvent, useEffect, useRef } from 'react';
import { scrollToId } from './homeData';

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };

/** Dot grid behind the band; dots are pushed away by the pointer and spring back. */
function useDotField(canvas: React.RefObject<HTMLCanvasElement>) {
    useEffect(() => {
        const cv = canvas.current;
        const host = cv?.parentElement;
        const ctx = cv?.getContext('2d');
        if (!cv || !host || !ctx) return;

        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const pts: Dot[] = [];
        let W = 0;
        let H = 0;
        let mx = -999;
        let my = -999;
        let raf = 0;

        const build = (r: DOMRect) => {
            W = r.width;
            H = r.height;
            const dpr = Math.min(devicePixelRatio, 2);
            cv.width = W * dpr;
            cv.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            pts.length = 0;
            const gap = 20;
            for (let y = gap / 2; y < H; y += gap)
                for (let x = gap / 2; x < W; x += gap) pts.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
        };

        const draw = (move: boolean) => {
            ctx.clearRect(0, 0, W, H);
            for (const p of pts) {
                if (move) {
                    const dx = p.x - mx;
                    const dy = p.y - my;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 7000) {
                        const f = ((7000 - d2) / 7000) * 2;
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
                const disp = Math.min(1, Math.hypot(p.x - p.hx, p.y - p.hy) / 20);
                ctx.fillStyle = disp > 0.15 ? `rgba(60,194,154,${0.4 + disp * 0.5})` : 'rgba(13,21,44,0.08)';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.3 + disp * 1.8, 0, 6.283);
                ctx.fill();
            }
        };

        // Reduced motion: a still dot grid, redrawn only when the band changes size.
        if (reduce) {
            const still = () => {
                const b = cv.getBoundingClientRect();
                if (!b.width) return;
                build(b);
                draw(false);
            };
            still();
            addEventListener('resize', still);
            return () => removeEventListener('resize', still);
        }

        const loop = () => {
            raf = requestAnimationFrame(loop);
            const b = cv.getBoundingClientRect();
            if (b.bottom < 0 || b.top > innerHeight || !b.width) return;
            if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) build(b);
            draw(true);
        };
        const onMove = (e: globalThis.MouseEvent) => {
            const b = cv.getBoundingClientRect();
            mx = e.clientX - b.left;
            my = e.clientY - b.top;
        };
        const onLeave = () => {
            mx = my = -999;
        };
        host.addEventListener('mousemove', onMove);
        host.addEventListener('mouseleave', onLeave);
        loop();

        return () => {
            cancelAnimationFrame(raf);
            host.removeEventListener('mousemove', onMove);
            host.removeEventListener('mouseleave', onLeave);
        };
    }, [canvas]);
}

export default function HelpBand() {
    const canvas = useRef<HTMLCanvasElement>(null);
    useDotField(canvas);

    const goContact = (e: MouseEvent) => {
        e.preventDefault();
        scrollToId('contact');
    };

    return (
        <section aria-labelledby="h-help" className="bg-navy px-6 py-[clamp(40px,5vw,64px)]">
            <div
                data-reveal="1"
                className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[10px] border border-[rgba(170,0,255,0.35)] bg-white"
            >
                <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
                <div className="pointer-events-none relative flex flex-wrap items-center gap-6 px-[clamp(20px,3vw,40px)] py-7">
                    <span className="grid h-[68px] w-[68px] shrink-0 place-items-center rounded-full bg-teal">
                        <Ic name="messages-square" size={28} invert />
                    </span>
                    <div className="flex min-w-[240px] flex-1 flex-col gap-1.5">
                        <h2
                            id="h-help"
                            className="m-0 font-display text-[clamp(20px,2vw,26px)] font-semibold text-navy"
                        >
                            Need help. We are here to assist you.
                        </h2>
                        <p className="m-0 text-sm text-ink">
                            Feel free to get in touch with our support team. We're here to help you every step of the
                            way.
                        </p>
                    </div>
                    <a
                        href="#contact"
                        onClick={goContact}
                        data-magnetic="1"
                        className="pointer-events-auto flex h-[46px] items-center rounded-full bg-[#F8D270] px-7 text-[13px] font-medium tracking-[0.06em] text-navy transition-transform duration-[250ms] ease-in-out hover:text-navy"
                    >
                        GET SUPPORT
                    </a>
                </div>
            </div>
        </section>
    );
}
