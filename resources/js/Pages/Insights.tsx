import { articleHref, fmtDate, readMins } from '@/Components/Insights/articleMeta';
import Ic from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { Article, SeoProps } from '@/types/site';
import { useMemo, useState } from 'react';

type Props = { articles: Article[]; seo: SeoProps };

export default function Insights({ articles, seo }: Props) {
    const [q, setQ] = useState('');
    const [cat, setCat] = useState('All');

    const all = useMemo(
        () =>
            articles.map((a, i) => ({
                ...a,
                href: articleHref(a),
                dateLabel: fmtDate(a.date),
                mins: readMins(a),
                delay: `${(i % 3) * 70}ms`,
            })),
        [articles],
    );
    const cats = useMemo(() => ['All', ...new Set(all.map((a) => a.cat))], [all]);

    const needle = q.trim().toLowerCase();
    const filtered = all.filter(
        (a) => (cat === 'All' || a.cat === cat) && (!needle || (a.t + a.ex + a.cat).toLowerCase().includes(needle)),
    );
    const showFeatured = cat === 'All' && !needle && filtered.length > 0;
    const featured = showFeatured ? filtered[0] : null;
    const list = showFeatured ? filtered.slice(1) : filtered;

    return (
        <SiteLayout active="insights">
            <Seo seo={seo} />

            <section className="px-6 pb-[clamp(40px,5vw,56px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Insights
                        </span>
                    </nav>
                    <div className="flex flex-col items-center gap-4 text-center">
                        <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                            <Ic name="newspaper" size={16} />
                            Insights
                        </span>
                        <h1
                            data-reveal="1"
                            data-delay="80"
                            className="m-0 max-w-[880px] font-display text-[clamp(32px,4vw,50px)] font-semibold leading-[1.15]"
                        >
                            Expert Insights on Web Design, SEO &amp; WordPress
                        </h1>
                        <p
                            data-reveal="1"
                            data-delay="160"
                            className="m-0 max-w-[760px] text-[15.5px] leading-[1.85] text-ink"
                        >
                            Practical, plain-language articles for business owners and marketers — how websites earn
                            trust, how search engines and AI tools understand your business, and what goes into
                            building reliable WordPress software.
                        </p>
                        <label
                            data-reveal="1"
                            data-delay="220"
                            className="mt-1.5 flex h-[52px] w-[min(100%,520px)] items-center gap-2.5 rounded-full bg-white px-[18px] shadow-card focus-within:ring-2 focus-within:ring-teal"
                        >
                            <Ic name="search" size={17} className="shrink-0" />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search articles"
                                aria-label="Search articles"
                                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[15px] text-navy outline-none placeholder:text-muted/70 focus:ring-0"
                            />
                        </label>
                        <div role="group" aria-label="Filter by category" className="flex flex-wrap justify-center gap-2">
                            {cats.map((c) => {
                                const on = cat === c;
                                return (
                                    <button
                                        key={c}
                                        type="button"
                                        aria-pressed={on}
                                        onClick={() => setCat(c)}
                                        className={`h-[38px] rounded-full border px-4 text-[13px] ${
                                            on ? 'border-navy bg-navy text-white' : 'border-navy/10 bg-white text-navy'
                                        }`}
                                    >
                                        {c}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {featured && (
                <section className="px-6 pb-[clamp(40px,5vw,64px)]">
                    <a
                        href={featured.href}
                        data-reveal="1"
                        data-cursor="Read"
                        className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] overflow-hidden rounded-card bg-white text-navy shadow-card hover:text-navy"
                    >
                        <span className="block aspect-[3/2] min-h-[320px] overflow-hidden bg-white">
                            <img
                                src={featured.img}
                                alt={featured.t}
                                width={900}
                                height={600}
                                className="box-border h-full w-full object-contain p-[clamp(12px,2vw,24px)] transition-transform duration-1000 ease-[ease] hover:scale-105"
                            />
                        </span>
                        <span className="flex flex-col justify-center gap-3.5 p-[clamp(24px,4vw,48px)]">
                            <span className="flex items-center gap-2.5 text-[13px] text-teal">
                                <span className="flex h-[26px] items-center rounded-full bg-mint-soft px-2.5">Featured</span>
                                {featured.cat}
                            </span>
                            <span className="font-display text-[clamp(24px,2.6vw,32px)] font-semibold leading-tight">
                                {featured.t}
                            </span>
                            <span className="text-[15px] leading-[1.8] text-ink">{featured.ex}</span>
                            <span className="flex items-center gap-4 text-[13px] text-muted">
                                <span className="flex items-center gap-1.5">
                                    <Ic name="calendar" size={14} />
                                    <time dateTime={featured.date}>{featured.dateLabel}</time>
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Ic name="clock" size={14} />
                                    {featured.mins} min read
                                </span>
                            </span>
                            <span className="text-[12.5px] font-medium tracking-[0.06em] text-teal">READ ARTICLE →</span>
                        </span>
                    </a>
                </section>
            )}

            <section aria-label="Articles" className="px-6 pb-[clamp(72px,8vw,110px)]">
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-7">
                    {list.map((b) => (
                        <a
                            key={b.slug}
                            href={b.href}
                            data-cursor="Read"
                            style={{ animationDelay: b.delay }}
                            className="flex animate-[rise_.5s_ease_both] flex-col overflow-hidden rounded-card bg-white text-navy shadow-card transition-[transform,box-shadow] duration-[350ms] ease-[ease] hover:-translate-y-1.5 hover:text-navy hover:shadow-[0_24px_44px_-18px_rgba(13,21,44,0.24)]"
                        >
                            <span className="block aspect-[3/2] overflow-hidden border-b border-navy/[0.06] bg-white">
                                <img
                                    src={b.img}
                                    alt={b.t}
                                    width={600}
                                    height={400}
                                    loading="lazy"
                                    className="box-border h-full w-full object-contain p-[clamp(12px,2vw,24px)] transition-transform duration-[800ms] ease-[ease] hover:scale-[1.06]"
                                />
                            </span>
                            <span className="flex flex-1 flex-col gap-2.5 px-[22px] pb-6 pt-[22px]">
                                <span className="text-[12.5px] text-teal">{b.cat}</span>
                                <span className="font-display text-[19px] font-semibold leading-[1.35]">{b.t}</span>
                                <span className="flex-1 text-sm leading-[1.7] text-body">{b.ex}</span>
                                <span className="mt-2 flex items-center justify-between text-[12.5px] text-muted">
                                    <span>
                                        {b.dateLabel} · {b.mins} min
                                    </span>
                                    <span className="font-medium tracking-[0.06em] text-teal">READ MORE</span>
                                </span>
                            </span>
                        </a>
                    ))}
                </div>
                <div aria-live="polite">
                    {filtered.length === 0 && (
                        <div className="mx-auto max-w-[1200px] rounded-card border border-dashed border-navy/20 p-14 text-center text-muted">
                            No articles match.
                        </div>
                    )}
                </div>
            </section>
        </SiteLayout>
    );
}
