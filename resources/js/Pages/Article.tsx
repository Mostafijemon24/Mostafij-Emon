import { articleHref, fmtDate, readMins, slugify } from '@/Components/Insights/articleMeta';
import Ic from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { BRAND } from '@/lib/siteStatic';
import { Article as ArticleRecord, ArticleBlock, SeoProps } from '@/types/site';
import { useState } from 'react';

type Props = { article: ArticleRecord; articles: ArticleRecord[]; seo: SeoProps };

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const strList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((i): i is string => typeof i === 'string') : []);

/** FAQ pairs from either ['faq', [[q, a], ...]] or a single ['faq', q, a] block. */
const faqPairs = (b: ArticleBlock): { q: string; a: string }[] =>
    Array.isArray(b[1])
        ? b[1].filter(Array.isArray).map((pair) => ({ q: str(pair[0]), a: str(pair[1]) }))
        : [{ q: str(b[1]), a: str(b[2]) }];

const H2 = 'font-display text-[clamp(22px,2.2vw,28px)] font-semibold scroll-mt-[130px]';
const META = 'flex items-center gap-1.5 text-[13px] text-muted';

function Block({ block, id }: { block: ArticleBlock; id: string }) {
    const [kind, value] = block;
    switch (kind) {
        case 'p':
            return <p className="m-0 text-pretty text-[16.5px] leading-[1.9] text-[#2A2F45]">{str(value)}</p>;
        case 'h2':
            return (
                <h2 id={id} className={`mb-0 mt-[22px] leading-[1.3] ${H2}`}>
                    {str(value)}
                </h2>
            );
        case 'ul':
            return (
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                    {strList(value).map((item) => (
                        <li key={item} className="flex gap-3 text-base leading-[1.7] text-[#2A2F45]">
                            <Ic name="circle-check" size={18} className="mt-1 shrink-0 self-start" />
                            {item}
                        </li>
                    ))}
                </ul>
            );
        case 'tip':
            return (
                <aside className="flex gap-3.5 rounded-card bg-mint-soft p-5">
                    <Ic name="lightbulb" size={20} className="shrink-0 self-start" />
                    <span className="text-[15px] leading-[1.75] text-navy">{str(value)}</span>
                </aside>
            );
        case 'faq':
            return (
                <section aria-labelledby={id} className="mt-[22px] flex flex-col gap-3">
                    <h2 id={id} className={`m-0 ${H2}`}>
                        Frequently asked questions
                    </h2>
                    {faqPairs(block).map((f) => (
                        <div key={f.q} className="flex flex-col gap-1.5 rounded-card bg-white px-5 py-[18px]">
                            <h3 className="m-0 font-display text-[16.5px] font-semibold">{f.q}</h3>
                            <p className="m-0 text-[15px] leading-[1.75] text-body">{f.a}</p>
                        </div>
                    ))}
                </section>
            );
        default:
            return null;
    }
}

export default function Article({ article: a, articles, seo }: Props) {
    const [copied, setCopied] = useState(false);

    // Stable, unique ids for the headings the "On this page" list links to.
    const seen = new Map<string, number>();
    const unique = (base: string) => {
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        return n ? `${base}-${n + 1}` : base;
    };
    const ids = (a.blocks ?? []).map(([kind, value]) =>
        kind === 'h2' ? unique(slugify(str(value)) || 'section') : kind === 'faq' ? unique('faq') : '',
    );
    const toc = (a.blocks ?? []).flatMap(([kind, value], i) =>
        kind === 'h2' ? [{ t: str(value), id: ids[i] }] : kind === 'faq' && ids[i] === 'faq' ? [{ t: 'FAQ', id: 'faq' }] : [],
    );
    // The design lists the FAQ entry last.
    toc.sort((x, y) => Number(x.id === 'faq') - Number(y.id === 'faq'));

    const related = articles.filter((x) => x.slug !== a.slug).slice(0, 3);
    const mins = readMins(a);

    const share = () => {
        try {
            void navigator.clipboard.writeText(window.location.href).catch(() => undefined);
        } catch {
            // Clipboard unavailable (insecure context / old browser): the label still confirms the click.
        }
        setCopied(true);
    };

    return (
        <SiteLayout active="insights">
            {/* Article and FAQPage JSON-LD are already in the server-built graph. */}
            <Seo seo={seo} />

            <article>
                <header className="px-6 pb-[clamp(32px,4vw,48px)] pt-[clamp(40px,6vw,72px)]">
                    <div className="mx-auto flex max-w-[880px] flex-col gap-5">
                        <nav
                            aria-label="Breadcrumb"
                            className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
                        >
                            <a href="/" className="text-muted hover:text-navy">
                                Home
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <a href="/insights" className="text-muted hover:text-navy">
                                Insights
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <span className="text-navy" aria-current="page">
                                {a.cat}
                            </span>
                        </nav>
                        <span className="text-sm text-teal">{a.cat}</span>
                        <h1 className="m-0 animate-[rise_.6s_ease_both] font-display text-[clamp(30px,4vw,48px)] font-semibold leading-[1.18]">
                            {a.t}
                        </h1>
                        <p className="m-0 text-[17px] leading-[1.7] text-body">{a.ex}</p>
                        <div className="flex flex-wrap items-center gap-[18px] border-t border-navy/10 pt-3.5">
                            <span className="flex items-center gap-2.5">
                                <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white">
                                    <img
                                        src={BRAND.portraitHero}
                                        alt="Mostafij Emon"
                                        width={40}
                                        height={40}
                                        className="h-full w-full object-cover object-[center_12%] mix-blend-multiply"
                                    />
                                </span>
                                <span className="flex flex-col">
                                    <span className="text-sm font-medium">Mostafij Emon</span>
                                    <span className="text-xs text-muted">WordPress Developer &amp; SEO Specialist</span>
                                </span>
                            </span>
                            <span className={META}>
                                <Ic name="calendar" size={14} />
                                Published <time dateTime={a.date}>{fmtDate(a.date)}</time>
                            </span>
                            {a.updated && (
                                <span className={META}>
                                    <Ic name="refresh-cw" size={14} />
                                    Updated <time dateTime={a.updated}>{fmtDate(a.updated)}</time>
                                </span>
                            )}
                            <span className={META}>
                                <Ic name="clock" size={14} />
                                {mins} min read
                            </span>
                        </div>
                    </div>
                </header>

                {a.img && (
                    <div className="px-6">
                        <div className="mx-auto flex max-w-[1100px] justify-center overflow-hidden rounded-card bg-white">
                            <img
                                src={a.img}
                                alt={a.t}
                                width={900}
                                height={600}
                                className="box-border block h-auto max-h-[560px] w-full max-w-[900px] object-contain p-[clamp(12px,2vw,28px)]"
                            />
                        </div>
                    </div>
                )}

                <div className="px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(40px,5vw,64px)]">
                    <div className="mx-auto flex max-w-[1100px] flex-wrap items-start gap-[clamp(28px,4vw,56px)]">
                        <aside className="sticky top-[130px] flex max-w-[260px] flex-[1_1_220px] flex-col gap-3.5">
                            <nav aria-label="On this page" className="flex flex-col gap-2.5 rounded-card bg-white p-5">
                                <span className="flex items-center gap-2 font-display text-[15px] font-semibold">
                                    <Ic name="list" size={15} />
                                    On this page
                                </span>
                                {toc.map((t) => (
                                    <a
                                        key={t.id}
                                        href={`#${t.id}`}
                                        className="border-l-2 border-navy/10 py-1 pl-2.5 text-[13.5px] leading-normal text-body hover:border-teal hover:text-teal"
                                    >
                                        {t.t}
                                    </a>
                                ))}
                            </nav>
                            <button
                                type="button"
                                onClick={share}
                                className="flex h-[42px] items-center justify-center gap-2 rounded-full border border-navy/[0.14] bg-transparent text-[13px] text-navy"
                            >
                                <Ic name="link" size={15} />
                                <span aria-live="polite">{copied ? 'Link copied' : 'Copy link'}</span>
                            </button>
                        </aside>

                        <div className="flex min-w-0 max-w-[720px] flex-[999_1_480px] flex-col gap-[18px]">
                            {(a.blocks ?? []).map((block, i) => (
                                <Block key={i} block={block} id={ids[i]} />
                            ))}
                            <div className="mt-7 flex flex-wrap items-center gap-[18px] rounded-card bg-white p-6">
                                <span className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full bg-cream">
                                    <img
                                        src={BRAND.portraitHero}
                                        alt="Mostafij Emon"
                                        width={72}
                                        height={72}
                                        loading="lazy"
                                        className="h-full w-full object-cover object-[center_12%] mix-blend-multiply"
                                    />
                                </span>
                                <span className="flex min-w-[220px] flex-1 flex-col gap-1.5">
                                    <span className="font-display text-[17px] font-semibold">About the author</span>
                                    <span className="text-sm leading-[1.7] text-body">
                                        Mostafij Emon is a WordPress web developer, SEO specialist and author of four
                                        plugins on WordPress.org.{' '}
                                        <a href="/about" className="text-teal hover:text-navy">
                                            More about Mostafij →
                                        </a>
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <section aria-labelledby="h-related" className="px-6 pb-[clamp(40px,5vw,64px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
                        <h2 id="h-related" className="m-0 font-display text-[clamp(24px,2.6vw,32px)] font-semibold">
                            Related articles
                        </h2>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6">
                            {related.map((b) => (
                                <a
                                    key={b.slug}
                                    href={articleHref(b)}
                                    className="flex flex-col overflow-hidden rounded-card bg-white text-navy shadow-card transition-transform duration-[350ms] ease-[ease] hover:-translate-y-1.5 hover:text-navy"
                                >
                                    <span className="block aspect-[3/2] overflow-hidden border-b border-navy/[0.06] bg-white">
                                        <img
                                            src={b.img}
                                            alt={b.t}
                                            width={600}
                                            height={400}
                                            loading="lazy"
                                            className="box-border h-full w-full object-contain p-[clamp(12px,2vw,24px)]"
                                        />
                                    </span>
                                    <span className="flex flex-col gap-2 p-[18px]">
                                        <span className="text-[12.5px] text-teal">{b.cat}</span>
                                        <span className="font-display text-[17px] font-semibold leading-[1.35]">{b.t}</span>
                                    </span>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            </article>
        </SiteLayout>
    );
}
