import { Ic } from '@/Components/Site/Ic';
import { Project } from '@/types/site';
import { useState } from 'react';
import { WORK_CATS } from './homeData';

export default function Portfolio({ projects }: { projects: Project[] }) {
    const [filter, setFilter] = useState('All');

    // The design's categories, in its order, plus any category added later from the dashboard.
    const cats = [...WORK_CATS, ...new Set(projects.map((p) => p.cat).filter((c) => !WORK_CATS.includes(c)))];
    const works = projects.filter((p) => filter === 'All' || p.cat === filter);

    return (
        <section id="portfolio" aria-labelledby="h-portfolio" className="px-6 py-[clamp(72px,8vw,110px)]">
            <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                <div className="flex flex-col items-center gap-[18px] text-center">
                    <h2
                        id="h-portfolio"
                        data-reveal="1"
                        className="m-0 max-w-[720px] text-balance font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-navy"
                    >
                        A Unique Blend of Expertise and Creativity in Design and Development
                    </h2>
                    <p data-reveal="1" className="m-0 max-w-[860px] text-pretty text-[15px] leading-[1.8] text-ink">
                        In my portfolio, you'll find a collection of professional, mobile-friendly web design and
                        development projects for healthcare, legal and local businesses — each built to be
                        SEO-friendly and easy to manage.
                    </p>
                    <div role="group" aria-label="Filter projects" className="mt-2 flex flex-wrap justify-center gap-2">
                        {cats.map((c) => {
                            const on = filter === c;
                            const count = c === 'All' ? projects.length : projects.filter((p) => p.cat === c).length;
                            return (
                                <button
                                    key={c}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setFilter(c)}
                                    className={`h-10 rounded-full border px-[18px] text-[13.5px] font-normal transition-all duration-200 ${
                                        on ? 'border-navy bg-navy text-white' : 'border-navy/[0.18] bg-transparent text-navy'
                                    }`}
                                >
                                    {c} <span className="ml-1 opacity-60">{count}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-x-9 gap-y-12">
                    {works.map((w, k) => (
                        <a
                            // Keyed by filter as well, so the cards rise in again when the filter changes.
                            key={`${filter}:${w.slug}`}
                            href={`/work/${w.slug}`}
                            data-cursor="View"
                            className="flex animate-rise flex-col gap-[18px] text-left text-navy hover:text-navy"
                            style={{ animationDuration: '.5s', animationDelay: `${(k % 3) * 70}ms` }}
                        >
                            <span className="flex w-full flex-col items-center transition-transform duration-[450ms] ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-2">
                                <img
                                    src={w.img}
                                    alt={`${w.n} website shown on a laptop`}
                                    width={1200}
                                    height={800}
                                    loading="lazy"
                                    decoding="async"
                                    className="block h-auto w-full [filter:drop-shadow(0_24px_30px_rgba(13,21,44,0.16))]"
                                />
                            </span>
                            <span className="flex items-start justify-between gap-3 px-1">
                                <span className="flex flex-col gap-[3px]">
                                    <span className="font-display text-[17px] font-semibold">{w.n}</span>
                                    <span className="text-[13.5px] text-muted">{w.ind}</span>
                                </span>
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-navy/15">
                                    <Ic name="arrow-up-right" size={15} />
                                </span>
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
