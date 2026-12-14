import Ic from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { faqNode, withNodes } from '@/lib/seo';
import { SeoProps, Service as ServiceRecord } from '@/types/site';
import { useState } from 'react';

type Props = { service: ServiceRecord; services: ServiceRecord[]; seo: SeoProps };

const STEPS = [
    ['phone', 'Discovery call', 'We talk through your goals, audience and current situation.'],
    ['file-text', 'Proposal', 'You receive a written scope, timeline and fixed quote.'],
    ['pen-tool', 'Work begins', 'Regular previews and updates while the work is in progress.'],
    ['list-checks', 'Review', 'You check everything and request changes before sign-off.'],
    ['life-buoy', 'Delivery & support', 'Handover, training and optional ongoing support.'],
];
const WHY = [
    ['badge-check', 'WordPress.org plugin author', 'Four plugins approved through the official review process.'],
    ['search-check', 'SEO built into everything', 'Structure, speed and schema are considered from the first step.'],
    ['messages-square', 'Clear communication', 'Plain-language updates and honest timelines — no jargon.'],
    ['shield-check', 'Careful, maintainable work', 'Clean builds your team can manage after handover.'],
];
const PILLS = [
    ['file-check', 'Fixed written quote'],
    ['globe', 'Remote, worldwide'],
    ['mail-check', 'Reply in 2 business days'],
];

const H2 = 'm-0 font-display text-[clamp(26px,2.8vw,36px)] font-semibold leading-[1.25]';
const CARD = 'rounded-card bg-white shadow-[0_2px_18px_0_rgba(131,0,233,0.10)]';
const LIFT =
    'transition-[transform,box-shadow] duration-[350ms] ease-[ease] hover:-translate-y-1.5 hover:shadow-[0_8px_28px_0_rgba(131,0,233,0.16)]';

export default function Service({ service: s, services, seo }: Props) {
    const [faq, setFaq] = useState(0);
    const name = s.t || 'this service';
    const faqs = [
        {
            q: `How much does ${name} cost?`,
            a: 'Pricing depends on scope. After a short discovery call you receive a fixed written quote, so the cost is clear before any work begins.',
        },
        {
            q: 'How long does it take?',
            a: 'Timelines vary with the size of the project and how quickly content and feedback are available. Your proposal includes a realistic schedule.',
        },
        {
            q: 'What do you need from me to get started?',
            a: 'A short description of your business and goals, access to your current website or accounts where relevant, and any brand materials you already have.',
        },
        {
            q: 'Do you offer ongoing support after delivery?',
            a: 'Yes. You can choose a monthly care plan or ask for help whenever you need it.',
        },
        {
            q: 'Can this be combined with other services?',
            a: 'Yes — most clients combine services, for example website design with SEO and Google Business Profile setup. Combining them usually saves time and cost.',
        },
    ];
    const others = services.filter((x) => x.slug !== s.slug);

    return (
        <SiteLayout active="services">
            {/* The FAQ answers are on the page, so they join the server-built JSON-LD graph. */}
            <Seo seo={withNodes(seo, faqNode(faqs))} />

            <article>
                <section className="px-6 pb-[clamp(48px,6vw,80px)] pt-[clamp(40px,6vw,72px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                            <a href="/" className="text-muted hover:text-navy">
                                Home
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <a href="/services" className="text-muted hover:text-navy">
                                Services
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <span className="text-navy" aria-current="page">
                                {s.t}
                            </span>
                        </nav>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                            <div className="flex animate-[rise_.6s_ease_both] flex-col gap-[18px]">
                                <span className="grid h-16 w-16 place-items-center rounded-full bg-teal">
                                    <Ic name={s.icon} size={28} invert />
                                </span>
                                <h1 className="m-0 font-display text-[clamp(32px,4vw,50px)] font-semibold leading-[1.15]">
                                    {s.t}
                                </h1>
                                <p className="m-0 text-[clamp(16px,1.4vw,19px)] leading-[1.65]">{s.short}</p>
                                <div className="flex flex-wrap gap-2">
                                    {PILLS.map(([icon, label]) => (
                                        <span
                                            key={label}
                                            className="flex h-8 items-center gap-1.5 rounded-full bg-cream px-3 text-[13px]"
                                        >
                                            <Ic name={icon} size={14} />
                                            {label}
                                        </span>
                                    ))}
                                </div>
                                <div className="mt-2 flex flex-wrap gap-3">
                                    <a
                                        data-magnetic="1"
                                        href={`/contact?service=${s.slug}`}
                                        className="flex h-12 items-center rounded-full bg-teal px-7 text-[13px] font-medium tracking-[0.06em] text-white transition-transform duration-[250ms] ease-[ease] hover:text-white"
                                    >
                                        REQUEST THIS SERVICE
                                    </a>
                                    <a
                                        href="/work"
                                        className="flex h-12 items-center rounded-full border-[1.5px] border-navy px-[26px] text-[13px] font-medium tracking-[0.06em] text-navy hover:text-navy"
                                    >
                                        SEE RELATED WORK
                                    </a>
                                </div>
                            </div>
                            <div className="relative aspect-[5/4] animate-[rise_.8s_.15s_ease_both] overflow-hidden rounded-card bg-cream shadow-[0_2px_18px_0_rgba(131,0,233,0.10)]">
                                {s.photo && (
                                    <img src={s.photo} alt={s.t} className="h-full w-full object-cover" fetchPriority="high" />
                                )}
                                {s.img && (
                                    <span className="absolute -bottom-px right-4 block h-28 w-[150px] overflow-hidden rounded-t-card bg-white p-3">
                                        <img src={s.img} alt="" className="block h-[88px] w-[126px] object-contain" />
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="h-overview" className="bg-field px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-start gap-[clamp(32px,5vw,64px)]">
                        <div className="flex flex-col gap-4">
                            <h2 id="h-overview" data-reveal="1" className={H2}>
                                What This Service Covers
                            </h2>
                            {s.body.map((b, i) => (
                                <p key={i} data-reveal="1" className="m-0 text-[15.5px] leading-[1.9] text-body [text-wrap:pretty]">
                                    {b}
                                </p>
                            ))}
                            <p data-reveal="1" className="m-0 text-[15.5px] leading-[1.9] text-body [text-wrap:pretty]">
                                Every engagement begins with a short conversation about your goals, so the work is shaped
                                around your business rather than a fixed package. You receive a clear scope and timeline
                                before anything starts, and regular updates until it is delivered.
                            </p>
                        </div>
                        {s.problems.length > 0 && (
                            <div data-reveal="1" className={`${CARD} flex flex-col gap-3.5 p-[clamp(22px,3vw,32px)]`}>
                                <h3 className="m-0 flex items-center gap-2.5 font-display text-[19px] font-semibold">
                                    <Ic name="circle-alert" size={19} />
                                    Problems this solves
                                </h3>
                                {s.problems.map((p) => (
                                    <span
                                        key={p}
                                        className="flex gap-3 border-t border-navy/[0.08] pt-3 text-[14.5px] leading-[1.6] text-body"
                                    >
                                        <Ic name="circle-x" size={17} className="mt-0.5 shrink-0" />
                                        {p}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {s.deliver.length > 0 && (
                    <section aria-labelledby="h-included" className="px-6 py-[clamp(56px,7vw,96px)]">
                        <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                            <div className="flex flex-col items-center gap-3.5 text-center">
                                <h2 id="h-included" data-reveal="1" className={H2}>
                                    What&apos;s Included
                                </h2>
                                <p data-reveal="1" className="m-0 max-w-[680px] text-[15px] leading-[1.85] text-ink">
                                    The deliverables you can expect. The exact list is confirmed in your written proposal.
                                </p>
                            </div>
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-5">
                                {s.deliver.map((d, i) => (
                                    <div
                                        key={d}
                                        data-reveal="1"
                                        data-delay={String((i % 4) * 70)}
                                        className={`${CARD} ${LIFT} flex flex-col gap-3 p-6`}
                                    >
                                        <span className="flex items-center justify-between">
                                            <span className="grid h-11 w-11 place-items-center rounded-full bg-mint-soft">
                                                <Ic name="check" size={19} />
                                            </span>
                                            <span className="font-display text-2xl font-semibold text-[#E3E5EC]">
                                                {String(i + 1).padStart(2, '0')}
                                            </span>
                                        </span>
                                        <span className="font-display text-[17px] font-semibold leading-[1.35]">{d}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                <section aria-labelledby="h-steps" className="bg-navy px-6 py-[clamp(56px,7vw,96px)] text-white">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                        <div className="flex flex-col items-center gap-3.5 text-center">
                            <h2 id="h-steps" data-reveal="1" className={`${H2} text-white`}>
                                How It Works
                            </h2>
                            <p data-reveal="1" className="m-0 max-w-[680px] text-[15px] leading-[1.85] text-white">
                                Five clear steps from first message to finished work.
                            </p>
                        </div>
                        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4 p-0">
                            {STEPS.map(([icon, t, d], k) => (
                                <li
                                    key={t}
                                    data-reveal="1"
                                    data-delay={String(k * 70)}
                                    className="flex flex-col gap-3 rounded-card bg-white p-[22px] text-navy"
                                >
                                    <span className="flex items-center justify-between">
                                        <span className="grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-teal">
                                            <Ic name={icon} size={19} />
                                        </span>
                                        <span className="font-display text-[26px] font-semibold text-[#E3E5EC]">0{k + 1}</span>
                                    </span>
                                    <h3 className="m-0 font-display text-[17px] font-semibold">{t}</h3>
                                    <p className="m-0 text-sm leading-[1.7] text-body">{d}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section aria-labelledby="h-tools" className="px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                        <div data-reveal="1" className="relative aspect-[4/3] overflow-hidden rounded-card bg-cream">
                            {s.img && (
                                <img
                                    src={s.img}
                                    alt={`${s.t} illustration`}
                                    loading="lazy"
                                    className="absolute inset-[clamp(24px,4vw,56px)] h-[calc(100%-2*clamp(24px,4vw,56px))] w-[calc(100%-2*clamp(24px,4vw,56px))] object-contain"
                                />
                            )}
                        </div>
                        <div className="flex flex-col gap-4">
                            <h2 id="h-tools" data-reveal="1" className={H2}>
                                Tools &amp; Why Work With Me
                            </h2>
                            {s.tech.length > 0 && (
                                <div data-reveal="1" className="flex flex-wrap gap-2">
                                    {s.tech.map((t) => (
                                        <span
                                            key={t}
                                            className="flex h-[34px] items-center rounded-full border border-navy/[0.12] px-3.5 text-[13.5px]"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            )}
                            {WHY.map(([icon, t, d]) => (
                                <span key={t} data-reveal="1" className="flex items-start gap-3.5">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-mint-soft">
                                        <Ic name={icon} size={18} />
                                    </span>
                                    <span className="flex flex-col gap-[3px]">
                                        <span className="text-[15.5px] font-medium">{t}</span>
                                        <span className="text-sm leading-[1.65] text-ink">{d}</span>
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                <section aria-labelledby="h-sfaq" className="bg-field px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto flex max-w-[880px] flex-col gap-8">
                        <h2 id="h-sfaq" data-reveal="1" className={`${H2} text-center`}>
                            Frequently Asked Questions
                        </h2>
                        <div className="flex flex-col border-t border-navy/10">
                            {faqs.map((f, i) => {
                                const open = faq === i;
                                return (
                                    <div key={f.q} className="border-b border-navy/10">
                                        <button
                                            type="button"
                                            onClick={() => setFaq(open ? -1 : i)}
                                            aria-expanded={open}
                                            className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-5 text-left font-display text-[17px] font-semibold text-navy"
                                        >
                                            {f.q}
                                            <Ic
                                                name="plus"
                                                size={18}
                                                className="shrink-0 transition-transform duration-300"
                                                style={{ transform: `rotate(${open ? 45 : 0}deg)` }}
                                            />
                                        </button>
                                        {/* Always in the DOM so search engines and AI tools can read every answer. */}
                                        <p
                                            hidden={!open}
                                            className="m-0 animate-rise-fast pb-[22px] text-[15px] leading-[1.85] text-body"
                                        >
                                            {f.a}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {others.length > 0 && (
                    <section aria-labelledby="h-other" className="px-6 py-[clamp(56px,7vw,96px)]">
                        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
                            <div className="flex flex-wrap items-center justify-between gap-3.5">
                                <h2 id="h-other" className="m-0 font-display text-[clamp(24px,2.6vw,32px)] font-semibold">
                                    Other Services
                                </h2>
                                <a
                                    href="/services"
                                    className="flex items-center gap-1.5 text-[13px] font-medium tracking-[0.04em] text-teal hover:text-navy"
                                >
                                    ALL SERVICES <Ic name="arrow-right" size={14} />
                                </a>
                            </div>
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,255px),1fr))] gap-5">
                                {others.map((o) => (
                                    <a
                                        key={o.slug}
                                        href={`/services/${o.slug}`}
                                        data-reveal="1"
                                        data-cursor="Open"
                                        className={`${CARD} ${LIFT} flex flex-col gap-3 p-[22px] text-navy hover:text-navy`}
                                    >
                                        <span className="block h-[110px] overflow-hidden">
                                            {o.img && (
                                                <img src={o.img} alt="" loading="lazy" className="block h-[110px] w-full object-contain" />
                                            )}
                                        </span>
                                        <span className="font-display text-[17px] font-semibold leading-[1.3]">{o.t}</span>
                                        <span className="flex items-center gap-1.5 text-[12.5px] font-medium tracking-[0.06em] text-teal">
                                            LEARN MORE <Ic name="arrow-up-right" size={14} />
                                        </span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </article>
        </SiteLayout>
    );
}
