import SiteLayout from '@/Layouts/SiteLayout';
import Seo from '@/Components/Site/Seo';
import { Ic, MI } from '@/Components/Site/Ic';
import { faqNode, withNodes } from '@/lib/seo';
import { BRAND, TECH } from '@/lib/siteStatic';
import { Product, Project, SeoProps, Service } from '@/types/site';
import { useSite } from '@/lib/site';
import { useState } from 'react';

type Props = {
    services: Service[];
    products: Product[];
    projects: Project[];
    seo: SeoProps;
};

const UN = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

// [icon, label, value, flag]
const FACTS: [string, string, string, string][] = [
    ['user', 'Name', 'Mostafij Emon', ''],
    ['briefcase', 'Role', 'WordPress Web Developer & SEO Specialist', ''],
    ['map-pin', 'Based in', 'Bangladesh', ''],
    ['globe', 'Clients in', 'USA and worldwide (remote)', ''],
    ['calendar', 'Working since', '2020', 'verify'],
    ['layout-template', 'Websites built', '100+ WordPress websites', 'verify'],
    [
        'plug',
        'WordPress.org plugins',
        'FusionWrite AI, Mass Meta Creator AI, Nexcode Shield, Nexus Lead Suite',
        '',
    ],
    ['sparkles', 'Focus', 'WordPress, SEO, Google Business Profile, plugins, AI tools', ''],
];

// [title, tag, icon, unsplash id, alt, paragraphs]
const STORY: [string, string, string, string, string, string[]][] = [
    [
        'Learning the craft',
        'Foundations',
        'graduation-cap',
        '1499951360447-b19be8fe80f5',
        'Developer workspace with laptop and notebook',
        [
            'I started with web design and WordPress, learning how themes, plugins and page builders fit together — and, just as importantly, how real businesses use their websites day to day.',
            'Early projects taught me that a beautiful layout is only half the job. If customers cannot find the phone number, or if a page takes too long to load on a mobile network, the design has failed its purpose.',
        ],
    ],
    [
        'Building for real clients',
        'Client work',
        'briefcase',
        '1519389950473-47ba0277781c',
        'Team collaborating on laptops',
        [
            'Most of my client work has been for healthcare providers, law firms and local businesses in the United States. These sites need to communicate trust, explain services clearly and perform well in local search.',
            'Alongside design and development, I took on SEO, Google Business Profile setup and ongoing maintenance — the full lifecycle of a business website rather than just the launch.',
        ],
    ],
    [
        'Becoming a plugin author',
        'WordPress.org',
        'plug',
        '1461749280684-dccba630e2f6',
        'PHP source code on a monitor',
        [
            'Repeated client problems — security hardening, lead management, bulk SEO metadata — turned into reusable tools. I packaged them as plugins and submitted them to the official WordPress.org directory.',
            'The review process pushed my code quality forward: careful sanitization and escaping, capability checks, clear readme files and predictable behavior. Four plugins are now approved and publicly available.',
        ],
    ],
    [
        'AI tools and products',
        'Now',
        'sparkles',
        '1551288049-bebda4e38f71',
        'Analytics dashboard on a laptop screen',
        [
            'Today I focus on practical AI features inside WordPress — tools like FusionWrite AI and Mass Meta Creator AI that save hours of writing and SEO work while keeping a human in control.',
            'I am also building SaaS products and this portfolio platform, with its own content management and SEO dashboard, using Laravel and React.',
        ],
    ],
];

// [icon, title, text]
const PRIN: [string, string, string][] = [
    [
        'target',
        'Clarity before decoration',
        'Every page should answer what you do, who it is for and what to do next — before any visual flourish.',
    ],
    [
        'smartphone',
        'Mobile first, always',
        'Most visitors arrive on a phone. Layouts, tap targets and speed are designed for that reality first.',
    ],
    [
        'search-check',
        'SEO built in, not bolted on',
        'Structure, headings, schema and internal links are part of the build, not an afterthought.',
    ],
    [
        'pencil-ruler',
        'Easy for clients to manage',
        'Sites are built so your team can safely update content without calling a developer.',
    ],
    [
        'shield-check',
        'Secure and maintainable',
        'Fewer, well-maintained plugins, clean code and regular updates reduce long-term risk.',
    ],
    [
        'handshake',
        'Honest communication',
        'Clear scope, realistic timelines and no inflated promises about rankings or results.',
    ],
];

// [title, icon, unsplash id, text]
const INDS: [string, string, string, string][] = [
    ['Dental practices', 'smile', '1629909613654-28e377c37b09', 'General, cosmetic and emergency dentistry'],
    ['Medical clinics', 'stethoscope', '1580281657527-47f249e8f4df', 'Primary care, internal medicine, pediatrics'],
    ['Specialist care', 'heart-pulse', '1505751172876-fa1923c5c528', 'Oncology and emergency care'],
    ['Law firms', 'scale', '1589829545856-d10d557cf95f', 'Immigration and family law'],
    ['Beauty & salons', 'scissors', '1560066984-138dadb4c035', 'Salons and beauty services'],
    ['Training & associations', 'users', '1517245386807-bb43f82c33c4', 'Safety training and professional bodies'],
];

// [icon, title, text]
const STEPS: [string, string, string][] = [
    ['phone', 'Discovery call', 'We discuss your goals, audience, current website and what success looks like.'],
    ['map', 'Plan & structure', 'A sitemap, page outlines and SEO priorities — agreed before design starts.'],
    ['pen-tool', 'Design & build', 'Responsive design and WordPress development, with previews along the way.'],
    ['rocket', 'Launch', 'Testing, SEO checks, analytics setup and a smooth go-live.'],
    ['life-buoy', 'Support', 'Training, maintenance plans and ongoing SEO if you need them.'],
];

const FAQS = [
    {
        q: 'Who is Mostafij Emon?',
        a: 'Mostafij Emon is a WordPress web developer and SEO specialist based in Bangladesh. He designs and develops WordPress websites, provides SEO and Google Business Profile services, and has published four plugins on WordPress.org.',
    },
    {
        q: 'Where are you based, and do you work with clients abroad?',
        a: 'I am based in Bangladesh and work remotely with clients in the United States and other countries. Communication happens over email, video calls and shared project boards.',
    },
    {
        q: 'What services do you offer?',
        a: 'Custom website design, SEO, Google Business Profile setup, website maintenance, digital marketing, graphic design and WooCommerce e-commerce, plus custom WordPress plugin development.',
    },
    {
        q: 'Which WordPress plugins have you published?',
        a: 'FusionWrite AI, Mass Meta Creator AI, Nexcode Shield and Nexus Lead Suite are available on the official WordPress.org plugin directory.',
    },
    {
        q: 'Which page builders do you work with?',
        a: "Mainly Elementor and Divi, as well as the native block editor. I choose based on your team's preferences and the project's needs.",
    },
    {
        q: 'How do we start a project?',
        a: 'Send an enquiry through the contact page with a short description of what you need. I usually reply within two business days to schedule a discovery call.',
    },
];

// [icon file suffix, title, text] — "Excellence That Delivers" (copy from the live site)
const EXCELLENCE: [string, string, string][] = [
    ['expertise', 'Proven Expertise', "With over 6 years of hands-on experience in WordPress development and SEO, we know what works. We've helped 3600+ clients build fast, functional, and future-ready websites that truly perform."],
    ['services', 'All Services in One Place', "You don't need to go elsewhere. From web design and SEO to GMB optimization, branding, and ongoing maintenance—we offer everything under one roof to save you time and money."],
    ['seo', 'Built-In SEO Power', 'Every site is developed with smart on-page SEO, fast load times, and keyword-focused structure to help you rank better and attract more customers—without needing expensive SEO add-ons later.'],
    ['mobile', 'Fully Mobile-Friendly', 'Your website will be 100% responsive—designed to look amazing and function perfectly on desktops, tablets, and smartphones. This ensures your users enjoy a seamless experience on every device.'],
    ['pricing', 'Affordable, Transparent Pricing', "We believe in quality that doesn't break the bank. Our pricing is clear, fair, and flexible—whether you're a small business or an expanding brand, we'll match your budget without cutting corners."],
    ['support', 'Real Support, Real People', "We don't disappear after delivery. You'll get continued support, regular updates, and expert advice—whenever you need it. Your success is our long-term priority."],
];

const H2 = 'm-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25]';
const LEAD = 'm-0 max-w-[760px] text-[15px] leading-[1.85] text-ink';

export default function About({ seo }: Props) {
    const site = useSite();
    const [faq, setFaq] = useState(0);
    // FAQ answers are on the page, so they join the server-built JSON-LD graph.
    const withFaq = withNodes(seo, faqNode(FAQS));

    return (
        <SiteLayout active="about">
            <Seo seo={withFaq} />

            <section className="px-[clamp(20px,2.5vw,36px)] pb-[clamp(48px,6vw,80px)] pt-[clamp(32px,4vw,56px)]">
                <div className="mx-auto grid max-w-[1440px] grid-cols-[repeat(auto-fit,minmax(min(100%,460px),1fr))] items-center gap-[clamp(24px,3vw,44px)]">
                    <div className="flex flex-col gap-[30px]">
                        <h1
                            data-reveal="1"
                            data-delay="80"
                            className="m-0 font-display text-[clamp(30px,3.1vw,42px)] font-semibold leading-[1.28] text-navy"
                        >
                            A Passionate <span className="text-mint">Web</span>
                            <br />
                            <span className="text-mint">Developer &amp; SEO</span>{' '}
                            <span className="whitespace-nowrap">Specialist</span>
                        </h1>
                        <p
                            data-reveal="1"
                            data-delay="160"
                            className="m-0 text-[15.5px] leading-[1.9] text-navy [text-wrap:pretty]"
                        >
                            I am Mostafij Emon, a highly skilled WordPress Web Developer &amp; SEO Specialist with 6
                            years of experience in the industry. My passion lies in crafting user-friendly and
                            SEO-optimized websites that drive real business results. Currently, I am working as a Web
                            Developer at WevTEC, a leading agency in the United States, and also serving as the Lead
                            Web Developer at Animeight Studio, a remote agency based in Ghana. With my extensive
                            experience, I have helped businesses of all sizes, from small businesses to corporate
                            enterprises, achieve their online goals with high-performing websites and SEO-driven
                            marketing strategies.
                        </p>
                        <div data-reveal="1" data-delay="240" className="mt-1.5 flex flex-wrap gap-4">
                            <a
                                data-magnetic="1"
                                href="/contact"
                                className="flex h-[50px] items-center rounded-full bg-mint px-[34px] text-[14px] font-semibold tracking-[0.04em] text-white shadow-[0_2px_18px_0_rgba(131,0,233,0.25)] transition-[transform,background-color] duration-[250ms] ease-[ease] hover:bg-teal hover:text-white"
                            >
                                HIRE ME
                            </a>
                            {site.cvUrl && (
                                <a
                                    data-magnetic="1"
                                    href={site.cvUrl}
                                    download
                                    className="flex h-[50px] items-center rounded-full bg-white px-[34px] text-[14px] font-semibold tracking-[0.04em] text-navy shadow-[0_2px_18px_0_rgba(131,0,233,0.18)] transition-[transform,box-shadow] duration-[250ms] ease-[ease] hover:text-navy hover:shadow-[0_2px_18px_0_rgba(131,0,233,0.4)]"
                                >
                                    DOWNLOAD CV
                                </a>
                            )}
                        </div>
                    </div>
                    <div data-reveal="1" data-delay="200" className="flex min-w-0 items-center justify-center">
                        <img
                            src={BRAND.portraitBrush}
                            alt="Mostafij Emon sitting outdoors"
                            width={1362}
                            height={1049}
                            className="block h-auto w-full max-w-none"
                        />
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="excellence"
                className="bg-white px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(48px,6vw,88px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-[clamp(40px,5vw,64px)]">
                    <div className="flex flex-col items-center gap-[18px] text-center">
                        <h2
                            id="excellence"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-navy"
                        >
                            Excellence That Delivers
                        </h2>
                        <p data-reveal="1" className="m-0 max-w-[680px] text-[15px] leading-[1.85] text-navy [text-wrap:pretty]">
                            We don't just build websites—we build digital experiences that help your business grow,
                            convert, and stand out in today's competitive online world. With a focus on quality,
                            performance, and real results, we're here to support your success every step of the way.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-x-[clamp(28px,4vw,56px)] gap-y-[clamp(36px,5vw,64px)]">
                        {EXCELLENCE.map(([icon, t, d], i) => (
                            <div
                                key={t}
                                data-reveal="1"
                                data-delay={String((i % 3) * 80)}
                                className="grid grid-cols-[52px_1fr] items-start gap-5"
                            >
                                <img
                                    src={`/images/icons/excellence-${icon}.png`}
                                    alt=""
                                    width={52}
                                    height={52}
                                    className="h-[52px] w-[52px] object-contain"
                                />
                                <div className="flex flex-col gap-3">
                                    <h3 className="m-0 font-display text-[21px] font-semibold leading-[1.35] text-navy">{t}</h3>
                                    <p className="m-0 text-[14.5px] leading-[1.85] text-navy">{d}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <section
                aria-labelledby="glance"
                className="border-y border-navy/[0.06] bg-white px-6 py-[clamp(56px,6vw,80px)]"
            >
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-[clamp(32px,5vw,64px)]">
                    <div className="flex flex-col gap-4">
                        <h2
                            id="glance"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(26px,2.8vw,36px)] font-semibold leading-[1.25]"
                        >
                            At a glance
                        </h2>
                        <p data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-ink">
                            A short, factual summary of who I am and what I do — useful for clients, collaborators
                            and anyone looking for a reliable WordPress and SEO specialist.
                        </p>
                        <p data-reveal="1" className="m-0 text-[12.5px] text-muted">
                            Items marked “verify” are drafts to confirm before launch.
                        </p>
                    </div>
                    <dl className="m-0 grid grid-cols-[minmax(120px,0.6fr)_1fr] border-t border-navy/10">
                        {FACTS.map(([icon, k, v, flag]) => (
                            <div key={k} className="contents">
                                <dt className="flex items-center gap-2 border-b border-navy/10 py-3.5 pr-3 text-[13.5px] text-muted">
                                    <Ic name={icon} size={15} />
                                    {k}
                                </dt>
                                <dd className="m-0 border-b border-navy/10 py-3.5 text-[14.5px] text-navy">
                                    {v} <span className="text-[11.5px] text-[#B26B00]">{flag ? `· ${flag}` : ''}</span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section aria-labelledby="story" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-[clamp(48px,6vw,80px)]">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="story" data-reveal="1" className={H2}>
                            My Journey: From Websites to Products
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            How client work in WordPress and SEO grew into building and publishing my own software.
                        </p>
                    </div>
                    {STORY.map(([t, tag, icon, id, alt, paras], i) => (
                        <article
                            key={t}
                            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-center gap-[clamp(28px,4vw,56px)]"
                        >
                            <div
                                data-reveal="1"
                                className={`relative aspect-[4/3] overflow-hidden rounded-card shadow-[0_10px_30px_-12px_rgba(13,21,44,0.18)] ${
                                    i % 2 ? 'order-2' : ''
                                }`}
                            >
                                <img
                                    src={UN(id)}
                                    alt={alt}
                                    width={900}
                                    height={675}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-1000 ease-[ease] hover:scale-105"
                                />
                                <span className="absolute left-3.5 top-3.5 flex h-[30px] items-center gap-1.5 rounded-full bg-white px-3 text-[12.5px]">
                                    <Ic name={icon} size={14} />
                                    {tag}
                                </span>
                            </div>
                            <div className="flex flex-col gap-3.5">
                                <span data-reveal="1" className="text-[13px] text-teal">
                                    Chapter {`0${i + 1}`}
                                </span>
                                <h3
                                    data-reveal="1"
                                    className="m-0 font-display text-[clamp(22px,2.2vw,28px)] font-semibold leading-[1.3]"
                                >
                                    {t}
                                </h3>
                                {paras.map((para) => (
                                    <p
                                        key={para}
                                        data-reveal="1"
                                        className="m-0 text-[15px] leading-[1.85] text-body [text-wrap:pretty]"
                                    >
                                        {para}
                                    </p>
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section
                aria-labelledby="philosophy"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-11">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="philosophy" data-reveal="1" className={H2}>
                            How I Think About Websites
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            Six principles that guide every website, plugin and SEO project I take on.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-6">
                        {PRIN.map(([icon, t, d], k) => (
                            <div
                                key={t}
                                data-reveal="1"
                                data-delay={String((k % 3) * 80)}
                                className="flex flex-col gap-3 rounded-card bg-cream p-[26px] transition-[transform,background] duration-[350ms] ease-[ease] hover:-translate-y-1.5 hover:bg-white"
                            >
                                <span className="grid h-14 w-14 place-items-center rounded-full bg-white">
                                    <MI name={icon} size={28} />
                                </span>
                                <h3 className="mb-0 mt-1.5 font-display text-[19px] font-semibold">{t}</h3>
                                <p className="m-0 text-[14.5px] leading-[1.75] text-body">{d}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="industries" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-11">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="industries" data-reveal="1" className={H2}>
                            Industries I Work With
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            Most of my client work is for healthcare providers, legal practices and local service
                            businesses — sectors where trust, clarity and local search visibility matter most.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-5">
                        {INDS.map(([t, icon, id, d]) => (
                            <a
                                key={t}
                                href="/work"
                                data-reveal="1"
                                data-cursor="View"
                                className="relative block aspect-[4/3] overflow-hidden rounded-card text-white"
                            >
                                <img
                                    src={UN(id, 700)}
                                    alt={t}
                                    width={700}
                                    height={525}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-[800ms] ease-[ease] hover:scale-[1.08]"
                                />
                                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-[linear-gradient(transparent,rgba(13,21,44,0.85))] px-[18px] pb-4 pt-10">
                                    <span className="flex items-center gap-2 font-display text-[18px] font-semibold">
                                        <Ic name={icon} size={17} invert />
                                        {t}
                                    </span>
                                    <span className="text-[13px] text-[#E6E8F0]">{d}</span>
                                </span>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="skills"
                className="border-y border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-[clamp(32px,5vw,64px)]">
                    <div className="sticky top-[130px] flex flex-col gap-4">
                        <h2 id="skills" data-reveal="1" className={H2}>
                            Skills &amp; Technologies
                        </h2>
                        <p data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-ink">
                            The tools I use every week across design, development and search. I choose technology
                            based on what a project needs and what the client's team can maintain.
                        </p>
                        <div data-reveal="1" className="mt-2 aspect-[16/10] overflow-hidden rounded-card">
                            <img
                                src={UN('1461749280684-dccba630e2f6')}
                                alt="PHP code on a monitor"
                                width={900}
                                height={563}
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-3.5">
                        {TECH.map(([t, icon, items]) => (
                            <div
                                key={t}
                                data-reveal="1"
                                className="flex gap-4 rounded-card border border-navy/[0.08] bg-field p-5"
                            >
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-mint-soft">
                                    <Ic name={icon} size={20} />
                                </span>
                                <div className="flex flex-col gap-2.5">
                                    <h3 className="m-0 font-display text-[17px] font-semibold">{t}</h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {items.map((x) => (
                                            <span
                                                key={x}
                                                className="flex h-[30px] items-center rounded-full border border-navy/10 bg-white px-3 text-[13px] text-body"
                                            >
                                                {x}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="process" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-11">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="process" data-reveal="1" className={H2}>
                            What Working With Me Looks Like
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            A simple, transparent process — from the first call to launch and beyond.
                        </p>
                    </div>
                    <ol className="relative m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4 p-0">
                        {STEPS.map(([icon, t, d], k) => (
                            <li
                                key={t}
                                data-reveal="1"
                                data-delay={String(k * 70)}
                                className="flex flex-col gap-3 rounded-card bg-white p-[22px] shadow-card-soft"
                            >
                                <span className="flex items-center justify-between">
                                    <span className="grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-teal">
                                        <MI name={icon} size={19} />
                                    </span>
                                    <span className="font-display text-[28px] font-semibold text-[#DDD5C6]">
                                        {`0${k + 1}`}
                                    </span>
                                </span>
                                <h3 className="m-0 font-display text-[17px] font-semibold">{t}</h3>
                                <p className="m-0 text-[14px] leading-[1.7] text-body">{d}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section
                aria-labelledby="faq"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[880px] flex-col gap-9">
                    <h2 id="faq" data-reveal="1" className={`${H2} text-center`}>
                        Frequently Asked Questions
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
                                            aria-controls={`about-faq-${i}`}
                                            className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-5 text-left font-display text-[17px] font-semibold text-navy"
                                        >
                                            {f.q}
                                            <Ic
                                                name="plus"
                                                size={18}
                                                className={`shrink-0 transition-transform duration-300 ${
                                                    open ? 'rotate-45' : ''
                                                }`}
                                            />
                                        </button>
                                    </h3>
                                    {/* Answers stay in the DOM when collapsed so crawlers and AI search can read them. */}
                                    <p
                                        id={`about-faq-${i}`}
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
