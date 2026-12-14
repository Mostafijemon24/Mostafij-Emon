import DotField from '@/Components/Lab/DotField';
import { Ic } from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { Project, SeoProps } from '@/types/site';
import { MouseEvent, useRef, useState } from 'react';

type Props = { projects: Project[]; seo: SeoProps };

const LETTERS = 'BUILD'.split('');
const TILES = ['layout-template', 'plug', 'search-check', 'shield-check', 'sparkles', 'gauge'];
const RULES: [string, string][] = [
    ['gauge', 'Every experiment is measured for frame rate and CPU cost.'],
    ['eye-off', 'Animations pause when they leave the screen.'],
    ['accessibility', 'Reduced-motion preferences turn effects off completely.'],
    ['smartphone', 'Touch devices get a simpler, lighter version.'],
];

/** exp. 03 — each letter's weight follows the cursor's distance. Styles are set directly, no re-render. */
function WeightByProximity() {
    const letters = useRef<(HTMLSpanElement | null)[]>([]);

    const onMove = (e: MouseEvent<HTMLElement>) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        letters.current.forEach((el) => {
            if (!el) return;
            const b = el.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
            const k = Math.max(0, 1 - d / 280);
            el.style.fontWeight = String(Math.round(200 + k * 700));
            el.style.color = k > 0.6 ? '#17896A' : '#0D152C';
        });
    };
    const onLeave = () =>
        letters.current.forEach((el) => {
            if (!el) return;
            el.style.fontWeight = '300';
            el.style.color = '#0D152C';
        });

    return (
        <article
            data-reveal="1"
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-card bg-white p-5 shadow-card"
        >
            <div className="flex justify-between gap-3">
                <span className="text-[12.5px] text-muted">exp. 03 — Variable type</span>
                <span className="text-[12.5px] text-muted">hover the letters</span>
            </div>
            <div className="flex flex-1 items-center justify-center" role="img" aria-label="BUILD">
                {LETTERS.map((ch, i) => (
                    <span
                        key={i}
                        ref={(el) => {
                            letters.current[i] = el;
                        }}
                        aria-hidden
                        className="inline-block text-[clamp(72px,12vw,180px)] font-light leading-none text-navy [transition:font-weight_.15s_ease,color_.2s]"
                    >
                        {ch}
                    </span>
                ))}
            </div>
            <div className="flex flex-col gap-1.5">
                <h2 className="m-0 font-display text-[22px] font-semibold">Weight by proximity</h2>
                <p className="m-0 max-w-[640px] text-sm leading-[1.6] text-body">
                    Lexend is a variable font, so weight can change continuously. Each letter's weight is mapped to the
                    cursor's distance — the same font used across this site.
                </p>
            </div>
        </article>
    );
}

export default function Lab({ seo }: Props) {
    const [replayKey, setReplayKey] = useState(0);

    return (
        <SiteLayout active="none">
            <Seo seo={seo} />

            <section className="px-6 pb-[clamp(40px,5vw,64px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Lab
                        </span>
                    </nav>
                    <div className="flex flex-col items-center gap-4 text-center">
                        <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                            <Ic name="flask-conical" size={16} />
                            Creative lab
                        </span>
                        <h1
                            data-reveal="1"
                            data-delay="80"
                            className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                        >
                            Interactive Experiments in Motion, Canvas &amp; Type
                        </h1>
                        <p
                            data-reveal="1"
                            data-delay="160"
                            className="m-0 max-w-[760px] text-[15.5px] leading-[1.85] text-ink"
                        >
                            Small, live experiments — not videos. Each one tests an idea about motion, interaction or
                            performance that later finds its way into real websites in a calmer form. All of them
                            respect reduced-motion settings and pause when off-screen.
                        </p>
                    </div>
                </div>
            </section>

            <section className="px-6 pb-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-5">
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,460px),1fr))] gap-5">
                        <article
                            data-reveal="1"
                            className="relative min-h-[480px] overflow-hidden rounded-card bg-white shadow-card"
                        >
                            {/* Pure CSS: the tall screenshot slides up while hovered (the global reduced-motion rule removes the glide). */}
                            <div
                                data-cursor="Scroll"
                                className="absolute bottom-[120px] left-5 right-5 top-14 overflow-hidden rounded-card border border-navy/10 bg-white"
                            >
                                <img
                                    src="/images/screenshots/current-site-full-page.png"
                                    alt="Full-length screenshot of the current mostafijemon.com homepage"
                                    width={2279}
                                    height={10968}
                                    loading="lazy"
                                    className="block h-auto w-full translate-y-0 transition-transform duration-[9000ms] ease-[cubic-bezier(.45,0,.55,1)] hover:translate-y-[calc(-100%+300px)]"
                                />
                            </div>
                            <div className="pointer-events-none absolute left-5 right-5 top-5 flex justify-between gap-3">
                                <span className="text-[12.5px] text-muted">exp. 01 — Long-page preview</span>
                                <span className="text-[12.5px] text-muted">hover to scroll</span>
                            </div>
                            <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex flex-col gap-1.5">
                                <h2 className="m-0 font-display text-[22px] font-semibold">Hover-scroll page preview</h2>
                                <p className="m-0 text-sm leading-[1.6] text-body">
                                    A full-height screenshot that scrolls on hover — the pattern used to preview long
                                    client websites without opening them. Pure CSS, no JavaScript.
                                </p>
                            </div>
                        </article>

                        <article
                            data-reveal="1"
                            data-delay="90"
                            className="relative min-h-[480px] overflow-hidden rounded-card bg-teal text-white"
                        >
                            <DotField />
                            <div className="pointer-events-none absolute left-5 right-5 top-5 flex justify-between gap-3">
                                <span className="text-[12.5px] text-mint-soft">exp. 02 — Canvas 2D</span>
                                <span className="text-[12.5px] text-mint-soft">move through it</span>
                            </div>
                            <div className="pointer-events-none absolute bottom-5 left-5 right-5 flex flex-col gap-1.5">
                                <h2 className="m-0 font-display text-[22px] font-semibold">Magnetic field</h2>
                                <p className="m-0 text-sm leading-[1.6] text-mint-soft">
                                    Hundreds of points repel from the cursor and spring back home using simple velocity
                                    and damping. Runs only while visible.
                                </p>
                            </div>
                        </article>
                    </div>

                    <WeightByProximity />

                    <article
                        data-reveal="1"
                        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-6 rounded-card bg-white p-6 shadow-card"
                    >
                        <div className="flex flex-col justify-center gap-2.5">
                            <span className="text-[12.5px] text-muted">exp. 04 — Scroll reveal</span>
                            <h2 className="m-0 font-display text-[22px] font-semibold">Motion with restraint</h2>
                            <p className="m-0 text-[14.5px] leading-[1.75] text-body">
                                Content rises gently into place as it enters the viewport using IntersectionObserver —
                                no scroll listeners, no layout thrash, and nothing at all for visitors who prefer
                                reduced motion. Press replay to see it again.
                            </p>
                            <button
                                type="button"
                                onClick={() => setReplayKey((k) => k + 1)}
                                className="mt-1.5 flex h-[42px] items-center gap-2 self-start rounded-full border-0 bg-navy px-[18px] text-[12.5px] tracking-[0.06em] text-white"
                            >
                                <Ic name="rotate-ccw" size={14} invert />
                                REPLAY
                            </button>
                        </div>
                        {/* Remounting restarts the CSS animation. */}
                        <div key={replayKey} className="grid grid-cols-3 gap-2.5" aria-hidden>
                            {TILES.map((icon, i) => (
                                <span
                                    key={icon}
                                    className={`grid aspect-square animate-[rise_.7s_cubic-bezier(.2,.7,.2,1)_both] place-items-center rounded-card ${
                                        i % 3 === 1 ? 'bg-teal' : i % 3 === 2 ? 'bg-navy' : 'bg-cream'
                                    }`}
                                    style={{ animationDelay: `${i * 90}ms` }}
                                >
                                    <Ic name={icon} size={26} invert={i % 3 !== 0} />
                                </span>
                            ))}
                        </div>
                    </article>
                </div>
            </section>

            <section
                aria-labelledby="h-why"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                    <div data-reveal="1" className="aspect-[4/3] overflow-hidden rounded-card">
                        <img
                            src="https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=1000&q=75&auto=format&fit=crop"
                            alt="Colorful code on a screen"
                            width={1000}
                            height={750}
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex flex-col gap-3.5">
                        <h2
                            id="h-why"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(26px,2.8vw,34px)] font-semibold leading-tight"
                        >
                            Why a Lab?
                        </h2>
                        <p data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-body">
                            Client websites need to be fast, accessible and calm. Experiments are where I can push an
                            idea to its limits, measure the cost, and then decide how much of it belongs in production.
                        </p>
                        {RULES.map(([icon, t]) => (
                            <span key={icon} data-reveal="1" className="flex gap-3 text-[14.5px] leading-[1.6] text-body">
                                <Ic name={icon} size={18} className="mt-0.5 shrink-0" />
                                {t}
                            </span>
                        ))}
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
