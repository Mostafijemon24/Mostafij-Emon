import Ic from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { faqNode, withNodes } from '@/lib/seo';
import { Product as ProductRecord, SeoProps } from '@/types/site';
import { useState } from 'react';

type Props = { product: ProductRecord; products: ProductRecord[]; seo: SeoProps };

const TABS = [
    { label: 'Installation', icon: 'download' },
    { label: 'Requirements', icon: 'list-checks' },
    { label: 'Changelog', icon: 'history' },
] as const;
type Tab = (typeof TABS)[number]['label'];

const AI_PLUGINS = ['fusionwrite-ai', 'mass-meta-creator-ai'];
const H2 = 'm-0 font-display text-[clamp(24px,2.6vw,32px)] font-semibold';

export default function Product({ product: p, products, seo }: Props) {
    const [tab, setTab] = useState<Tab>('Installation');
    const [faq, setFaq] = useState(0);

    const ai = AI_PLUGINS.includes(p.slug);
    const wpUrl = `https://wordpress.org/plugins/search/${encodeURIComponent(p.name)}/`;
    const faqs = [
        {
            q: `Is ${p.name || 'the plugin'} free?`,
            a: 'Yes. It is available for free on the official WordPress.org plugin directory.',
        },
        {
            q: 'Does it work with my theme and page builder?',
            a: 'It is built with standard WordPress APIs and should work with any well-coded theme. Test on a staging site before deploying to production.',
        },
        ai
            ? {
                  q: 'Where is my API key stored?',
                  a: "The API key is stored in your WordPress database and used only on the server. It is never sent to visitors' browsers.",
              }
            : {
                  q: 'Will it slow my site down?',
                  a: 'It is designed to be lightweight, loading only what is needed on relevant admin and front-end screens.',
              },
        {
            q: 'Where can I get support?',
            a: "Use the support forum on the plugin's WordPress.org page, or contact me directly for custom work.",
        },
    ];
    const reqs = [
        ['WordPress', 'Recent version (synced from listing)'],
        ['PHP', 'Synced from listing'],
        ['Tested up to', 'Synced from listing'],
        ['License', 'GPLv2 or later'],
        ['External service', ai ? 'AI provider API key required' : 'None'],
    ];
    const others = products.filter((x) => x.slug !== p.slug);

    return (
        <SiteLayout active="products">
            {/* The FAQ answers are on the page, so they join the server-built JSON-LD graph. */}
            <Seo seo={withNodes(seo, faqNode(faqs))} />

            <article>
                <section className="px-6 pb-[clamp(48px,6vw,80px)] pt-[clamp(40px,6vw,72px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                        <nav
                            aria-label="Breadcrumb"
                            className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
                        >
                            <a href="/" className="text-muted hover:text-navy">
                                Home
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <a href="/products" className="text-muted hover:text-navy">
                                Products
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <span className="text-navy" aria-current="page">
                                {p.name}
                            </span>
                        </nav>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                            <div className="flex animate-[rise_.6s_ease_both] flex-col gap-[18px]">
                                <span className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-[18px] bg-teal">
                                    <Ic name={p.icon} size={34} invert className="block object-contain" />
                                </span>
                                <span className="flex items-center gap-2 text-sm text-teal">
                                    <Ic name="badge-check" size={16} />
                                    WordPress plugin · Approved
                                </span>
                                <h1 className="m-0 font-display text-[clamp(34px,4.4vw,54px)] font-semibold leading-[1.12]">
                                    {p.name}
                                </h1>
                                <p className="m-0 text-lg leading-[1.6]">{p.tag}</p>
                                <p className="m-0 text-[15px] leading-[1.85] text-ink">{p.desc}</p>
                                <div className="mt-1 flex flex-wrap gap-3">
                                    <a
                                        data-magnetic="1"
                                        href={wpUrl}
                                        target="_blank"
                                        rel="noopener"
                                        className="flex h-12 items-center gap-2 rounded-full bg-teal px-[26px] text-[13px] font-medium tracking-[0.06em] text-white transition-transform duration-[250ms] ease-[ease] hover:text-white"
                                    >
                                        <Ic name="download" size={16} invert />
                                        GET IT ON WORDPRESS.ORG
                                    </a>
                                    <a
                                        href="#install"
                                        className="flex h-12 items-center rounded-full border-[1.5px] border-navy px-6 text-[13px] font-medium tracking-[0.06em] text-navy hover:text-navy"
                                    >
                                        INSTALLATION
                                    </a>
                                </div>
                            </div>
                            {/* Illustrative photo, not a product screenshot. Shown whole (owner request): the
                                frame takes the photo's own proportions instead of cropping it. */}
                            {p.photo && (
                                <div className="animate-[rise_.8s_.15s_ease_both] overflow-hidden rounded-card bg-sand shadow-[0_20px_50px_-20px_rgba(13,21,44,0.3)]">
                                    <img
                                        src={p.photo}
                                        alt={`${p.name} — illustrative image`}
                                        width={1400}
                                        height={933}
                                        className="block h-auto w-full object-contain"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                <section className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-[clamp(40px,5vw,64px)]">
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-[clamp(28px,4vw,56px)]">
                            <div className="flex flex-col gap-3.5">
                                <h2 data-reveal="1" className={H2}>
                                    Why {p.name}?
                                </h2>
                                {p.long.map((l) => (
                                    <p key={l} data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-body">
                                        {l}
                                    </p>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                {p.features.map(([icon, t, d], k) => (
                                    <div
                                        key={t}
                                        data-reveal="1"
                                        data-delay={k * 70}
                                        className="flex flex-col gap-2.5 rounded-card bg-cream p-5"
                                    >
                                        <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-teal">
                                            <Ic name={icon} size={19} invert className="block object-contain" />
                                        </span>
                                        <h3 className="m-0 font-display text-base font-semibold">{t}</h3>
                                        <span className="text-[13.5px] leading-[1.6] text-ink">{d}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div role="tablist" aria-label="Plugin details" className="flex overflow-x-auto border-b border-navy/10">
                                {TABS.map((t) => {
                                    const on = tab === t.label;
                                    return (
                                        <button
                                            key={t.label}
                                            type="button"
                                            role="tab"
                                            id={`tab-${t.label}`}
                                            aria-selected={on}
                                            aria-controls={`panel-${t.label}`}
                                            onClick={() => setTab(t.label)}
                                            className={`-mb-px flex h-12 shrink-0 items-center gap-2 border-0 border-b-2 bg-transparent px-[18px] text-[14.5px] ${
                                                on ? 'border-teal text-navy' : 'border-transparent text-muted'
                                            }`}
                                        >
                                            <Ic name={t.icon} size={15} />
                                            {t.label}
                                        </button>
                                    );
                                })}
                            </div>
                            {/* Every panel stays in the DOM (hidden when inactive) so crawlers can read it. */}
                            <div id="install" className="scroll-mt-[140px]">
                                <div
                                    role="tabpanel"
                                    id="panel-Installation"
                                    aria-labelledby="tab-Installation"
                                    hidden={tab !== 'Installation'}
                                >
                                    <ol className="m-0 grid animate-rise list-none grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3 p-0">
                                        {p.steps.map((s, i) => (
                                            <li key={s} className="flex flex-col gap-2.5 rounded-card border border-navy/10 p-5">
                                                <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-[13px] text-white">
                                                    {i + 1}
                                                </span>
                                                <span className="text-[14.5px] leading-[1.6]">{s}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                                <div
                                    role="tabpanel"
                                    id="panel-Requirements"
                                    aria-labelledby="tab-Requirements"
                                    hidden={tab !== 'Requirements'}
                                >
                                    <dl className="m-0 grid max-w-[720px] animate-rise grid-cols-[minmax(140px,0.5fr)_1fr]">
                                        {reqs.map(([k, v]) => (
                                            <div key={k} className="contents">
                                                <dt className="border-b border-navy/[0.08] py-3 text-[13.5px] text-muted">
                                                    {k}
                                                </dt>
                                                <dd className="m-0 border-b border-navy/[0.08] py-3 text-[14.5px]">{v}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                                <div
                                    role="tabpanel"
                                    id="panel-Changelog"
                                    aria-labelledby="tab-Changelog"
                                    hidden={tab !== 'Changelog'}
                                >
                                    <div className="flex max-w-[720px] animate-rise gap-3.5 rounded-card border border-dashed border-navy/[0.22] p-6">
                                        <Ic name="history" size={22} className="shrink-0 self-start" />
                                        <span className="text-[14.5px] leading-[1.7] text-ink">
                                            Version history and changelog are synchronized from the official
                                            WordPress.org listing by the dashboard's sync job, so this page always
                                            matches the published release.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-5">
                            <h2 data-reveal="1" className={H2}>
                                Frequently asked questions
                            </h2>
                            <div className="flex max-w-[880px] flex-col border-t border-navy/10">
                                {faqs.map((f, i) => {
                                    const open = faq === i;
                                    return (
                                        <div key={f.q} className="border-b border-navy/10">
                                            <h3 className="m-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setFaq(open ? -1 : i)}
                                                    aria-expanded={open}
                                                    aria-controls={`pfaq-${i}`}
                                                    className="flex w-full items-center justify-between gap-4 border-0 bg-transparent py-[18px] text-left font-display text-base font-semibold text-navy"
                                                >
                                                    {f.q}
                                                    <Ic
                                                        name="plus"
                                                        size={18}
                                                        className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
                                                    />
                                                </button>
                                            </h3>
                                            {/* Answers stay in the DOM when collapsed so crawlers and AI search can read them. */}
                                            <p
                                                id={`pfaq-${i}`}
                                                hidden={!open}
                                                className="m-0 animate-rise-fast pb-5 text-[14.5px] leading-[1.8] text-body"
                                            >
                                                {f.a}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                        <h2 className={H2}>Other plugins</h2>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
                            {others.map((o) => (
                                <a
                                    key={o.slug}
                                    href={`/products/${o.slug}`}
                                    className="flex items-center gap-3.5 rounded-card bg-white p-[18px] text-navy shadow-card-soft transition-transform duration-300 hover:-translate-y-1 hover:text-navy"
                                >
                                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-mint-soft">
                                        <Ic name={o.icon} size={22} className="block object-contain" />
                                    </span>
                                    <span className="flex min-w-0 flex-col gap-0.5">
                                        <span className="font-display text-base font-semibold">{o.name}</span>
                                        <span className="text-[13px] text-muted">{o.tag}</span>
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
