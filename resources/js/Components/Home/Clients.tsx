import { CLIENT_LOGOS } from '@/lib/siteStatic';
import { useEffect, useRef, useState } from 'react';

const TOTAL = 3660;
// The slider moves three logos (200px tile + 20px gap) per page.
const PAGES = 9;
const STEP = 3 * 220;

export default function Clients() {
    const count = useRef<HTMLSpanElement>(null);
    const [page, setPage] = useState(0);
    const hold = useRef(false);

    // Advances one page every 3.2s, pauses while hovered, and stays still under reduced motion.
    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const t = window.setInterval(() => {
            if (!hold.current) setPage((p) => (p + 1) % PAGES);
        }, 3200);
        return () => window.clearInterval(t);
    }, []);

    // Counts up to the total the first time the heading scrolls into view. The server renders the
    // final number, so it is correct without JavaScript and under reduced motion.
    useEffect(() => {
        const el = count.current;
        if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let raf = 0;
        el.textContent = '0';
        const io = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            io.disconnect();
            const t0 = performance.now();
            const step = (t: number) => {
                const p = Math.min(1, (t - t0) / 1600);
                el.textContent = String(Math.round(TOTAL * (1 - Math.pow(1 - p, 3))));
                if (p < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
        });
        io.observe(el);
        return () => {
            io.disconnect();
            cancelAnimationFrame(raf);
            el.textContent = String(TOTAL);
        };
    }, []);

    return (
        <section aria-labelledby="h-clients" className="bg-navy py-[clamp(64px,7vw,96px)]">
            <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-3 px-6 text-center">
                <h2
                    id="h-clients"
                    data-reveal="1"
                    className="m-0 font-display text-[clamp(32px,3.6vw,48px)] font-semibold text-white"
                >
                    <span ref={count}>{TOTAL}</span>+ Happy Client's
                </h2>
                <p data-reveal="1" className="m-0 max-w-[860px] text-[15px] leading-[1.8] text-white">
                    <span className="text-mint">Note:</span> it is not possible to showcase the branding of all
                    clients. Some clients have privacy restrictions, so only those who agreed are shown below.
                </p>
            </div>
            <div className="mt-9 overflow-hidden [-webkit-mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
                <div
                    onMouseEnter={() => (hold.current = true)}
                    onMouseLeave={() => (hold.current = false)}
                    className="flex w-max gap-5 transition-transform duration-[800ms] ease-[cubic-bezier(.2,.7,.2,1)]"
                    style={{ transform: `translate3d(${-page * STEP}px,0,0)` }}
                >
                    {/* The list is doubled so the last pages stay filled; the copy is hidden from assistive tech. */}
                    {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((src, i) => {
                        const copy = i >= CLIENT_LOGOS.length;
                        return (
                            <span
                                key={i}
                                aria-hidden={copy || undefined}
                                className="grid h-24 w-[200px] shrink-0 place-items-center rounded-[2px] bg-white p-3.5 transition-transform duration-300 hover:-translate-y-1"
                            >
                                <img
                                    src={src}
                                    alt={copy ? '' : 'Client logo'}
                                    loading="lazy"
                                    decoding="async"
                                    className="max-h-full max-w-full object-contain"
                                />
                            </span>
                        );
                    })}
                </div>
            </div>
            <div
                role="tablist"
                aria-label="Client logo pages"
                className="mt-9 flex flex-wrap items-center justify-center gap-2 px-6"
            >
                {Array.from({ length: PAGES }, (_, i) => {
                    const on = page === i;
                    return (
                        <button
                            key={i}
                            type="button"
                            role="tab"
                            aria-selected={on}
                            aria-label={`Logos page ${i + 1}`}
                            onClick={() => setPage(i)}
                            className={`h-2.5 cursor-pointer rounded-full border-0 p-0 transition-[width,background-color] duration-[350ms] ease-[ease] ${on ? 'w-[34px] bg-mint' : 'w-2.5 bg-white'}`}
                        />
                    );
                })}
            </div>
        </section>
    );
}
