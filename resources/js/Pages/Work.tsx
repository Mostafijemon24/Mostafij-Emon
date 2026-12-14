import SiteLayout from '@/Layouts/SiteLayout';
import Seo from '@/Components/Site/Seo';
import { Ic, MI } from '@/Components/Site/Ic';
import { featsOf, workHref } from '@/Components/Work/shared';
import { Project, SeoProps } from '@/types/site';
import { useState } from 'react';

type Props = { projects: Project[]; seo: SeoProps };

const CATS: [string, string][] = [
    ['All', 'layout-grid'],
    ['Healthcare', 'stethoscope'],
    ['Business', 'briefcase'],
    ['Beauty & Retail', 'scissors'],
    ['Concepts', 'lightbulb'],
];

// Placement of the three overlapping laptops in the hero (left, top, width, z-index).
const HERO_POS = [
    { left: '2%', top: '18%', width: '48%', zIndex: 1 },
    { left: '24%', top: '4%', width: '52%', zIndex: 3 },
    { left: '50%', top: '18%', width: '48%', zIndex: 2 },
];

const STAT = 'flex flex-col gap-1.5 rounded-card bg-white p-[18px]';
const STAT_NUM = 'font-display text-[28px] font-semibold';
const STAT_LABEL = 'text-[12.5px] text-muted';

export default function Work({ projects, seo }: Props) {
    const [filter, setFilter] = useState('All');
    const [q, setQ] = useState('');
    const [grid, setGrid] = useState(true);

    const needle = q.trim().toLowerCase();
    const works = projects.filter(
        (w) =>
            (filter === 'All' || w.cat === filter) &&
            (!needle || (w.n + w.ind + w.loc).toLowerCase().includes(needle)),
    );
    const heroShots = [projects[1], projects[0], projects[2]].filter((w): w is Project => Boolean(w));
    const feats = featsOf(projects[0]);

    return (
        <SiteLayout active="work">
            <Seo seo={seo} />

            <section className="px-6 pb-[clamp(40px,5vw,64px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Work
                        </span>
                    </nav>

                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-end gap-[clamp(28px,4vw,56px)]">
                        <div className="flex flex-col gap-[18px]">
                            <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                                <Ic name="images" size={16} />
                                Portfolio
                            </span>
                            <h1
                                data-reveal="1"
                                data-delay="80"
                                className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                            >
                                Websites Built for Healthcare, Legal &amp; Local Businesses
                            </h1>
                            <p data-reveal="1" data-delay="160" className="m-0 text-[15.5px] leading-[1.85] text-ink">
                                A selection of WordPress websites designed and developed for clients in the United
                                States, plus a few self-initiated concepts. Each project combines responsive design,
                                clear structure and SEO foundations. Select any project to read its overview.
                            </p>
                        </div>

                        <div data-reveal="1" data-delay="200" className="flex flex-col gap-4">
                            <div className="relative aspect-[16/10] overflow-hidden rounded-card bg-white shadow-card">
                                {heroShots.map((s, i) => (
                                    <a
                                        key={s.slug}
                                        href={workHref(s)}
                                        data-cursor="View"
                                        style={HERO_POS[i]}
                                        className="absolute transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none"
                                    >
                                        <img
                                            src={s.img}
                                            alt={`${s.n} website on a laptop`}
                                            width={1200}
                                            height={800}
                                            className="block h-auto w-full object-contain drop-shadow-[0_18px_24px_rgba(13,21,44,0.18)]"
                                        />
                                    </a>
                                ))}
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className={STAT}>
                                    <Ic name="layout-template" size={20} />
                                    <span className={STAT_NUM} data-count={projects.length}>
                                        {projects.length}
                                    </span>
                                    <span className={STAT_LABEL}>projects shown</span>
                                </div>
                                <div className={STAT}>
                                    <Ic name="building-2" size={20} />
                                    <span className={STAT_NUM} data-count="8">
                                        8
                                    </span>
                                    <span className={STAT_LABEL}>industries</span>
                                </div>
                                <div className={STAT}>
                                    <Ic name="map-pin" size={20} />
                                    <span className={STAT_NUM}>USA</span>
                                    <span className={STAT_LABEL}>main client base</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section aria-label="Project directory" className="px-6 pb-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
                    <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-card bg-white p-3.5 shadow-[0_10px_30px_-12px_rgba(13,21,44,0.1)]">
                        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
                            {CATS.map(([c, icon]) => {
                                const on = filter === c;
                                const count = c === 'All' ? projects.length : projects.filter((w) => w.cat === c).length;
                                return (
                                    <button
                                        key={c}
                                        type="button"
                                        aria-pressed={on}
                                        onClick={() => setFilter(c)}
                                        className={`flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-all duration-200 ${
                                            on
                                                ? 'border-navy bg-navy text-white'
                                                : 'border-navy/[0.14] bg-transparent text-navy'
                                        }`}
                                    >
                                        <Ic name={icon} size={14} invert={on} />
                                        {c} <span className="opacity-60">{count}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="flex min-w-[240px] flex-1 items-center justify-end gap-2">
                            <label className="flex h-10 max-w-[280px] flex-1 items-center gap-2 rounded-full border border-navy/[0.12] px-3.5 focus-within:border-teal">
                                <Ic name="search" size={15} />
                                <input
                                    type="text"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Search projects"
                                    aria-label="Search projects"
                                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] text-navy outline-none placeholder:text-muted focus:ring-0"
                                />
                            </label>
                            <div role="group" aria-label="View" className="flex rounded-full bg-cream p-[3px]">
                                <button
                                    type="button"
                                    onClick={() => setGrid(true)}
                                    aria-label="Grid view"
                                    aria-pressed={grid}
                                    className={`grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-full border-0 ${
                                        grid ? 'bg-white' : 'bg-transparent'
                                    }`}
                                >
                                    <Ic name="layout-grid" size={15} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setGrid(false)}
                                    aria-label="List view"
                                    aria-pressed={!grid}
                                    className={`grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-full border-0 ${
                                        grid ? 'bg-transparent' : 'bg-white'
                                    }`}
                                >
                                    <Ic name="list" size={15} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {grid ? (
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,330px),1fr))] gap-x-8 gap-y-12">
                            {works.map((w, k) => (
                                <a
                                    key={w.slug}
                                    href={workHref(w)}
                                    data-cursor="View"
                                    style={{ animationDelay: `${(k % 3) * 70}ms` }}
                                    className="flex animate-[rise_.5s_ease_both] flex-col gap-4 text-navy hover:text-navy motion-reduce:animate-none"
                                >
                                    {/* Laptop mockup shown whole, never cropped (owner request). */}
                                    <span className="flex w-full flex-col items-center transition-transform duration-[450ms] ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-2 motion-reduce:transition-none">
                                        <img
                                            src={w.img}
                                            alt={`${w.n} website shown on a laptop`}
                                            width={1200}
                                            height={800}
                                            loading="lazy"
                                            className="block h-auto w-full object-contain drop-shadow-[0_24px_30px_rgba(13,21,44,0.16)]"
                                        />
                                    </span>
                                    <span className="flex items-start justify-between gap-3 px-1">
                                        <span className="flex flex-col gap-1">
                                            <span className="font-display text-[17px] font-semibold">{w.n}</span>
                                            <span className="flex items-center gap-1.5 text-[13px] text-muted">
                                                <Ic name={w.icon} size={13} />
                                                {w.ind} · {w.loc}
                                            </span>
                                        </span>
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-navy/[0.15]">
                                            <Ic name="arrow-up-right" size={15} />
                                        </span>
                                    </span>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col border-t border-navy/[0.12]">
                            {works.map((w) => (
                                <a
                                    key={w.slug}
                                    href={workHref(w)}
                                    className="grid grid-cols-[120px_1fr_auto] items-center gap-5 border-b border-navy/[0.12] px-2 py-4 text-navy transition-[background,padding] duration-[250ms] hover:bg-white hover:pl-[18px] hover:text-navy"
                                >
                                    <span className="block aspect-[3/2]">
                                        <img
                                            src={w.img}
                                            alt=""
                                            width={1200}
                                            height={800}
                                            loading="lazy"
                                            className="h-full w-full object-contain"
                                        />
                                    </span>
                                    <span className="flex flex-col gap-1">
                                        <span className="font-display text-lg font-semibold">{w.n}</span>
                                        <span className="text-[13.5px] text-muted">
                                            {w.ind} · {w.loc}
                                        </span>
                                    </span>
                                    <Ic name="arrow-up-right" size={18} />
                                </a>
                            ))}
                        </div>
                    )}

                    {works.length === 0 && (
                        <div
                            role="status"
                            className="rounded-card border border-dashed border-navy/20 p-14 text-center text-muted"
                        >
                            No projects match your search.
                        </div>
                    )}
                    <p className="m-0 text-[12.5px] text-muted">
                        Screenshots are from the live portfolio. Projects tagged “Concepts” are self-initiated design
                        explorations.
                    </p>
                </div>
            </section>

            <section
                aria-labelledby="h-approach"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-11">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2
                            id="h-approach"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-tight"
                        >
                            What Every Project Includes
                        </h2>
                        <p data-reveal="1" className="m-0 max-w-[760px] text-[15px] leading-[1.85] text-ink">
                            Whatever the industry, each website in this portfolio is built on the same foundations —
                            the details that separate a professional business website from a template.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-5">
                        {feats.map((f) => (
                            <div
                                key={f.t}
                                data-reveal="1"
                                data-delay={f.delay}
                                className="flex gap-4 rounded-card bg-cream p-[22px]"
                            >
                                <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-white">
                                    <MI name={f.icon} size={26} />
                                </span>
                                <span className="flex flex-col gap-1.5">
                                    <h3 className="m-0 font-display text-[17px] font-semibold">{f.t}</h3>
                                    <span className="text-sm leading-[1.7] text-body">{f.d}</span>
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-center">
                        <a
                            href="/case-studies"
                            className="flex h-[46px] items-center gap-2 rounded-full border-[1.5px] border-navy px-6 text-[12.5px] font-medium tracking-[0.06em] text-navy hover:text-navy"
                        >
                            READ CASE STUDIES <Ic name="arrow-right" size={15} />
                        </a>
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
