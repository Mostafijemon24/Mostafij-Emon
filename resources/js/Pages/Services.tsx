import { Ic, MI } from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { faqNode, withNodes } from '@/lib/seo';
import { Project, SeoProps, Service } from '@/types/site';
import { useEffect, useState } from 'react';

type Props = { services: Service[]; projects: Project[]; seo: SeoProps };

const UN = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&q=75&auto=format&fit=crop`;

// Short labels for the sticky service list, in service order.
const SHORT = [
    'Website design',
    'SEO',
    'GMB profile',
    'Social media',
    'Maintenance',
    'Digital marketing',
    'Graphic design',
    'E-commerce',
];

const PROC: { icon: string; t: string; d: string; img: string }[] = [
    {
        icon: 'phone',
        t: 'Discovery call',
        d: 'A 30-minute conversation about your business, audience, current website and goals. I ask about the enquiries you want more of, the pages customers visit most and anything that frustrates you today.',
        img: '1516321318423-f06f85e504b3',
    },
    {
        icon: 'file-text',
        t: 'Proposal & quote',
        d: 'You receive a written scope, timeline and fixed quote. It lists deliverables, what I need from you (content, logins, photos) and what is out of scope.',
        img: '1454165804606-c3d57bc86b40',
    },
    {
        icon: 'map',
        t: 'Structure & SEO plan',
        d: 'A sitemap, page outlines and keyword priorities. We agree on structure before any design starts, which avoids expensive changes later.',
        img: '1432888498266-38ffec3eaf0a',
    },
    {
        icon: 'pen-tool',
        t: 'Design & development',
        d: 'Responsive design and WordPress build with regular previews. You can comment directly on a staging site.',
        img: '1553877522-43269d4ea984',
    },
    {
        icon: 'list-checks',
        t: 'Testing & launch',
        d: 'Cross-device testing, speed checks, forms, redirects, analytics and Search Console setup — then a planned go-live.',
        img: '1460925895917-afdab827c52f',
    },
    {
        icon: 'life-buoy',
        t: 'Training & support',
        d: 'A short handover session or video, documentation, and optional maintenance or SEO plans.',
        img: '1522071820081-009f0129c71c',
    },
];

const PLANS: { icon: string; t: string; d: string; items: string[] }[] = [
    {
        icon: 'rocket',
        t: 'Project',
        d: 'A fixed-scope build: a new website, redesign, store or custom plugin, delivered against an agreed plan.',
        items: ['Fixed quote', 'Defined deliverables', 'Staging previews', 'Launch support'],
    },
    {
        icon: 'refresh-cw',
        t: 'Monthly care',
        d: 'Ongoing maintenance, small changes and monitoring for sites that need to stay secure and up to date.',
        items: ['Updates & backups', 'Security monitoring', 'Small content edits', 'Monthly report'],
    },
    {
        icon: 'trending-up',
        t: 'SEO partnership',
        d: 'Continuous SEO and content work for businesses that want steady growth in search visibility.',
        items: ['Technical fixes', 'Content plan', 'Local SEO', 'Progress reporting'],
    },
];

const FAQS = [
    {
        q: 'How much does a website cost?',
        a: 'Cost depends on the number of pages, features and how much content support you need. After a short discovery call you receive a fixed written quote, so there are no surprises.',
    },
    {
        q: 'How long does a typical project take?',
        a: 'A small business website usually takes several weeks. Timelines depend mainly on how quickly content and feedback are available.',
    },
    {
        q: 'Do you write the website content?',
        a: 'I can structure pages and draft SEO-friendly copy based on information you provide. Final facts — services, credentials, prices — should always be confirmed by you.',
    },
    {
        q: 'Can you improve my existing website instead of rebuilding it?',
        a: 'Yes. Many sites need targeted improvements — speed, structure, SEO or design updates — rather than a full rebuild. An audit is a good first step.',
    },
    {
        q: 'Do you guarantee Google rankings?',
        a: 'No honest provider can guarantee rankings. I focus on the work that consistently improves visibility: technical health, clear content, structured data and local signals.',
    },
    {
        q: 'Do you work with clients outside Bangladesh?',
        a: 'Yes — most clients are in the United States. Work happens remotely with clear written communication and scheduled calls.',
    },
];

const HERO_TAGS = [
    { icon: 'monitor-smartphone', t: 'Design' },
    { icon: 'search-check', t: 'SEO' },
    { icon: 'wrench', t: 'Care' },
];

// Distance kept between the top of a service section and the viewport top (sticky header + service list).
const ANCHOR_OFFSET = 150;

export default function Services({ services, seo }: Props) {
    const [proc, setProc] = useState(0);
    const [faq, setFaq] = useState(0);
    const [active, setActive] = useState('');
    // FAQ answers are on the page, so they join the server-built JSON-LD graph.
    const withFaq = withNodes(seo, faqNode(FAQS));

    useEffect(() => {
        const root = document.documentElement;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const previous = root.style.scrollBehavior;
        if (!reduced) root.style.scrollBehavior = 'smooth';

        // Highlight the service currently under the sticky list.
        const onScroll = () => {
            let cur = '';
            services.forEach((s) => {
                const el = document.getElementById(s.slug);
                if (el && el.getBoundingClientRect().top < 240) cur = s.slug;
            });
            setActive(cur);
        };

        // /services#seo: land on (and activate) the named service once the layout has settled.
        const hash = window.location.hash.slice(1);
        const timer = hash
            ? window.setTimeout(() => {
                  const el = document.getElementById(hash);
                  if (!el) return;
                  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - ANCHOR_OFFSET });
                  if (services.some((s) => s.slug === hash)) setActive(hash);
              }, 120)
            : undefined;

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (timer !== undefined) window.clearTimeout(timer);
            root.style.scrollBehavior = previous;
        };
    }, [services]);

    return (
        <SiteLayout active="services">
            <Seo seo={withFaq} />

            <section className="px-6 pb-[clamp(48px,6vw,72px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Services
                        </span>
                    </nav>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                        <div className="flex flex-col gap-[18px]">
                            <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                                <Ic name="briefcase" size={16} />
                                Services
                            </span>
                            <h1
                                data-reveal="1"
                                data-delay="80"
                                className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                            >
                                WordPress Design, SEO &amp; Digital Services for Growing Businesses
                            </h1>
                            <p
                                data-reveal="1"
                                data-delay="160"
                                className="m-0 text-pretty text-[15.5px] leading-[1.85] text-ink"
                            >
                                From a new website to better search visibility and ongoing care, these services cover
                                the full lifecycle of a business website. Each one can stand alone, but they work best
                                together: a well-structured site makes SEO easier, and good SEO makes every marketing
                                channel more effective.
                            </p>
                            <div data-reveal="1" data-delay="240" className="mt-1.5 flex flex-wrap gap-3">
                                <a
                                    data-magnetic="1"
                                    href="/contact"
                                    className="flex h-12 items-center rounded-full bg-teal px-7 text-[13px] font-medium tracking-[0.06em] text-white transition-transform duration-[250ms] ease-in-out hover:text-white"
                                >
                                    GET A QUOTE
                                </a>
                                <a
                                    href="#process"
                                    className="flex h-12 items-center rounded-full border-[1.5px] border-navy px-[26px] text-[13px] font-medium tracking-[0.06em] text-navy hover:text-navy"
                                >
                                    HOW IT WORKS
                                </a>
                            </div>
                        </div>
                        <div
                            data-reveal="1"
                            data-delay="200"
                            className="relative aspect-[5/4] overflow-hidden rounded-card shadow-[0_20px_50px_-20px_rgba(13,21,44,0.3)]"
                        >
                            <img
                                data-parallax="0.05"
                                src="https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200&q=75&auto=format&fit=crop"
                                alt="Designer working on a website layout"
                                width={1200}
                                height={800}
                                className="-mt-[7%] h-[115%] w-full object-cover"
                            />
                            <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
                                {HERO_TAGS.map((tag) => (
                                    <span
                                        key={tag.t}
                                        className="flex h-[34px] items-center gap-1.5 rounded-full bg-white px-3 text-[12.5px]"
                                    >
                                        <Ic name={tag.icon} size={14} />
                                        {tag.t}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <nav
                aria-label="Service list"
                className="sticky top-[76px] z-20 border-y border-navy/[0.06] bg-white/[0.94] backdrop-blur-[10px]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-wrap justify-center gap-1.5 px-6 py-2.5">
                    {services.map((s, i) => {
                        const on = active === s.slug;
                        return (
                            <a
                                key={s.slug}
                                href={`#${s.slug}`}
                                aria-current={on ? 'location' : undefined}
                                className={`flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12.5px] transition-all duration-200 ${
                                    on
                                        ? 'border-navy bg-navy text-white hover:text-white'
                                        : 'border-navy/10 bg-white text-navy hover:text-navy'
                                }`}
                            >
                                <Ic name={s.icon} size={14} invert={on} />
                                {SHORT[i] ?? s.t}
                            </a>
                        );
                    })}
                </div>
            </nav>

            <div className="flex flex-col gap-[clamp(64px,8vw,110px)] px-6 py-[clamp(48px,6vw,80px)]">
                {services.map((s, i) => (
                    <section
                        key={s.slug}
                        id={s.slug}
                        aria-labelledby={`h-${s.slug}`}
                        className="mx-auto grid w-full max-w-[1200px] scroll-mt-[150px] grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-start gap-[clamp(28px,4vw,56px)]"
                    >
                        <div className={`flex flex-col gap-3.5 ${i % 2 ? 'order-2' : ''}`}>
                            <div
                                data-reveal="1"
                                className="relative aspect-[16/11] overflow-hidden rounded-card shadow-[0_10px_30px_-12px_rgba(13,21,44,0.18)]"
                            >
                                <img
                                    src={s.photo}
                                    alt={s.t}
                                    width={1000}
                                    height={688}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-1000 ease-in-out hover:scale-105"
                                />
                                <span className="absolute -bottom-px right-3.5 grid h-[100px] w-[130px] place-items-center rounded-t-card bg-white p-2.5">
                                    <img
                                        src={s.img}
                                        alt=""
                                        loading="lazy"
                                        className="max-h-full max-w-full object-contain"
                                    />
                                </span>
                            </div>
                            <div data-reveal="1" className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-2.5 rounded-card bg-white p-[18px]">
                                    <span className="flex items-center gap-2 font-display text-[15px] font-semibold">
                                        <Ic name="circle-alert" size={16} />
                                        Problems solved
                                    </span>
                                    {s.problems.map((p) => (
                                        <span key={p} className="flex gap-2 text-[13px] leading-normal text-body">
                                            <span className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-teal" />
                                            {p}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex flex-col gap-2.5 rounded-card bg-white p-[18px]">
                                    <span className="flex items-center gap-2 font-display text-[15px] font-semibold">
                                        <Ic name="wrench" size={16} />
                                        Tools
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {s.tech.map((t) => (
                                            <span
                                                key={t}
                                                className="flex h-7 items-center rounded-full bg-cream px-2.5 text-xs text-body"
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-4">
                            <span data-reveal="1" className="flex items-center gap-2.5 text-[13px] text-teal">
                                <span className="grid h-10 w-10 place-items-center rounded-full bg-teal">
                                    <Ic name={s.icon} size={18} invert />
                                </span>
                                Service {i + 1} of {services.length}
                            </span>
                            <h2
                                id={`h-${s.slug}`}
                                data-reveal="1"
                                className="m-0 font-display text-[clamp(26px,2.8vw,36px)] font-semibold leading-tight"
                            >
                                {s.t}
                            </h2>
                            <p data-reveal="1" className="m-0 text-[16.5px] leading-[1.7] text-navy">
                                {s.short}
                            </p>
                            {s.body.map((b) => (
                                <p
                                    key={b}
                                    data-reveal="1"
                                    className="m-0 text-pretty text-[15px] leading-[1.85] text-body"
                                >
                                    {b}
                                </p>
                            ))}
                            <div
                                data-reveal="1"
                                className="mt-1.5 flex flex-col gap-3 border-t border-navy/10 pt-[18px]"
                            >
                                <h3 className="m-0 font-display text-[17px] font-semibold">What's included</h3>
                                <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-[18px] gap-y-2.5">
                                    {s.deliver.map((d) => (
                                        <span key={d} className="flex gap-2.5 text-sm leading-normal text-body">
                                            <Ic name="circle-check" size={17} className="mt-px shrink-0" />
                                            {d}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div data-reveal="1" className="mt-2 flex flex-wrap items-center gap-4">
                                <a
                                    href={`/contact?service=${s.slug}`}
                                    className="flex h-11 items-center rounded-full bg-navy px-[22px] text-[12.5px] font-medium tracking-[0.06em] text-white hover:text-white"
                                >
                                    REQUEST THIS SERVICE
                                </a>
                                <a
                                    href={`/services/${s.slug}`}
                                    className="flex items-center gap-1.5 text-[13px] font-medium tracking-[0.04em] text-teal hover:text-navy"
                                >
                                    VIEW FULL SERVICE PAGE <Ic name="arrow-up-right" size={14} />
                                </a>
                            </div>
                        </div>
                    </section>
                ))}
            </div>

            <section
                id="process"
                aria-labelledby="h-process"
                className="scroll-mt-[120px] border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-11">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2
                            id="h-process"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-tight"
                        >
                            How a Project Works
                        </h2>
                        <p data-reveal="1" className="m-0 max-w-[760px] text-[15px] leading-[1.85] text-ink">
                            Every engagement follows the same transparent steps, so you always know what happens next
                            and what is needed from you.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-[clamp(28px,4vw,56px)]">
                        <div className="flex flex-col">
                            {PROC.map((p, i) => {
                                const on = proc === i;
                                return (
                                    <button
                                        key={p.t}
                                        type="button"
                                        onClick={() => setProc(i)}
                                        aria-expanded={on}
                                        aria-controls={`proc-${i}`}
                                        className="grid grid-cols-[48px_1fr] gap-4 border-0 border-b border-solid border-navy/[0.08] bg-transparent py-4 text-left text-navy"
                                    >
                                        <span
                                            className={`grid h-12 w-12 place-items-center rounded-full transition-colors duration-300 ${
                                                on ? 'bg-mint-soft' : 'bg-cream'
                                            }`}
                                        >
                                            <MI name={p.icon} size={20} />
                                        </span>
                                        <span className="flex flex-col gap-1.5">
                                            <span className="font-display text-[17px] font-semibold">
                                                {i + 1}. {p.t}
                                            </span>
                                            {/* Kept in the DOM when collapsed so crawlers can read every step. */}
                                            <span
                                                id={`proc-${i}`}
                                                hidden={!on}
                                                className="animate-rise-fast text-[14.5px] leading-[1.75] text-body"
                                            >
                                                {p.d}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <div
                            data-reveal="1"
                            className="aspect-[4/3] overflow-hidden rounded-card shadow-[0_10px_30px_-12px_rgba(13,21,44,0.18)]"
                        >
                            <img
                                key={PROC[proc].img}
                                src={UN(PROC[proc].img)}
                                alt="Project stage illustration"
                                width={1000}
                                height={750}
                                loading="lazy"
                                className="h-full w-full animate-[rise_.5s_ease_both] object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section aria-labelledby="h-pricing" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2
                            id="h-pricing"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-tight"
                        >
                            Engagement Options
                        </h2>
                        <p data-reveal="1" className="m-0 max-w-[760px] text-[15px] leading-[1.85] text-ink">
                            Pricing depends on scope, so every project receives a written quote after a short discovery
                            call. These are the three common ways clients work with me.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-6">
                        {PLANS.map((p, i) => {
                            const hi = i === 1;
                            return (
                                <div
                                    key={p.t}
                                    data-reveal="1"
                                    data-delay={i * 90}
                                    className={`flex flex-col gap-4 rounded-card p-7 shadow-card transition-transform duration-[350ms] ease-in-out hover:-translate-y-1.5 ${
                                        hi ? 'bg-navy text-white' : 'bg-white text-navy'
                                    }`}
                                >
                                    <span
                                        className={`grid h-[52px] w-[52px] place-items-center rounded-xl ${
                                            hi ? 'bg-teal' : 'bg-mint-soft'
                                        }`}
                                    >
                                        <Ic name={p.icon} size={22} invert={hi} />
                                    </span>
                                    <h3 className="m-0 font-display text-[21px] font-semibold">{p.t}</h3>
                                    <p className={`m-0 text-[14.5px] leading-[1.75] ${hi ? 'text-[#D9DCE8]' : 'text-body'}`}>
                                        {p.d}
                                    </p>
                                    <div className="mt-1 flex flex-col gap-2">
                                        {p.items.map((item) => (
                                            <span
                                                key={item}
                                                className={`flex gap-2.5 text-sm ${hi ? 'text-[#D9DCE8]' : 'text-body'}`}
                                            >
                                                <Ic name="check" size={16} invert={hi} />
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                    <a
                                        href="/contact"
                                        className={`mt-auto flex h-[46px] items-center justify-center rounded-full text-[12.5px] font-medium tracking-[0.06em] ${
                                            hi ? 'bg-sun text-navy hover:text-navy' : 'bg-teal text-white hover:text-white'
                                        }`}
                                    >
                                        ASK FOR A QUOTE
                                    </a>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="h-faq"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[880px] flex-col gap-9">
                    <h2
                        id="h-faq"
                        data-reveal="1"
                        className="m-0 text-center font-display text-[clamp(28px,3vw,38px)] font-semibold leading-tight"
                    >
                        Services FAQ
                    </h2>
                    <div className="flex flex-col border-t border-navy/10">
                        {FAQS.map((f, i) => {
                            const open = faq === i;
                            return (
                                <div key={f.q} className="border-b border-navy/10">
                                    <h3 className="m-0">
                                        <button
                                            type="button"
                                            onClick={() => setFaq(open ? -1 : i)}
                                            aria-expanded={open}
                                            aria-controls={`faq-${i}`}
                                            className="flex w-full items-center justify-between gap-4 border-0 bg-transparent py-5 text-left font-display text-[17px] font-semibold text-navy"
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
                                        id={`faq-${i}`}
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
        </SiteLayout>
    );
}
