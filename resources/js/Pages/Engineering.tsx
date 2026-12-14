import SiteLayout from '@/Layouts/SiteLayout';
import Seo from '@/Components/Site/Seo';
import { Ic } from '@/Components/Site/Ic';
import { Product, SeoProps } from '@/types/site';
import { useState } from 'react';

type Props = {
    products: Product[];
    seo: SeoProps;
};

const UN = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&q=75&auto=format&fit=crop`;

type Layer = { t: string; icon: string; items: string[]; file: string; long: string; points: string[]; code: string };

const LAYERS: Layer[] = [
    {
        t: 'Interface',
        icon: 'layout-template',
        items: ['WordPress', 'Elementor', 'Divi', 'React'],
        file: 'widgets/register.php',
        long: 'The interface layer is everything a visitor sees and touches. For client sites it is usually WordPress with Elementor or Divi; for products it is React. The goal is the same: accessible, responsive layouts that load quickly and that non-developers can edit safely.',
        points: [
            'Custom widgets with locked-down styling so edits cannot break layouts',
            'Mobile-first CSS and responsive images',
            'Semantic HTML and correct heading order for accessibility and SEO',
        ],
        code: "add_action('elementor/widgets/register', function ($widgets) {\n    require_once __DIR__ . '/widgets/class-hero.php';\n    $widgets->register(new \\Nexcode\\Widgets\\Hero());\n});",
    },
    {
        t: 'Logic',
        icon: 'plug',
        items: ['PHP', 'Custom plugins', 'REST API', 'Laravel'],
        file: 'includes/class-rest.php',
        long: 'Business logic lives in plugins and services, not in themes. That means a design change never removes functionality, and features can be tested and reused across projects.',
        points: [
            'Namespaced, hook-driven plugin structure',
            'REST endpoints with nonce and capability checks',
            'Laravel services and queued jobs for SaaS back ends',
        ],
        code: "register_rest_route('nexus/v1', '/leads', [\n    'methods'             => 'POST',\n    'callback'            => [$this, 'store_lead'],\n    'permission_callback' => fn () => current_user_can('edit_posts'),\n]);",
    },
    {
        t: 'Intelligence',
        icon: 'brain-circuit',
        items: ['AI APIs', 'Prompt pipelines', 'Human review'],
        file: 'includes/class-ai.php',
        long: 'AI features are treated like any external service: called from the server, with timeouts, error handling and a review step. The aim is to save time on drafting and repetitive work while keeping a person responsible for what gets published.',
        points: [
            'API keys stored server-side, never sent to the browser',
            'Structured prompts with predictable, validated output',
            'Approval queue before AI-generated content goes live',
        ],
        code: "$response = wp_remote_post($endpoint, [\n    'headers' => ['Authorization' => 'Bearer ' . $key],\n    'body'    => wp_json_encode(['input' => $prompt]),\n    'timeout' => 30,\n]);",
    },
    {
        t: 'Search & Data',
        icon: 'database',
        items: ['MySQL', 'Schema.org', 'Search Console', 'Schedulers'],
        file: 'app/Jobs/SyncPlugins.php',
        long: 'The data layer covers the database, structured data and scheduled jobs. Clean schemas and accurate JSON-LD help search engines and AI tools understand content; scheduled syncs keep product information and sitemaps current.',
        points: [
            'Prepared queries and sanitized input',
            'JSON-LD generated from real page content',
            'Scheduled imports from GitHub and WordPress.org',
        ],
        code: 'Schedule::job(new SyncWordPressPlugins)\n    ->hourly()\n    ->withoutOverlapping()\n    ->onFailure(fn () => Notification::send($admin, new SyncFailed));',
    },
];

// [icon, title, unsplash id, alt, text, checklist]
const STD: [string, string, string, string, string, string[]][] = [
    [
        'shield-check',
        'Security',
        '1563986768609-322da13575f3',
        'Padlock representing website security',
        'Most WordPress compromises exploit predictable weaknesses. I reduce risk with a small set of well-maintained plugins, strict input handling and hardened configuration.',
        [
            'Sanitize input, escape output',
            'Nonces and capability checks on every action',
            'Minimal, maintained plugin set',
            'Hardened login and file permissions',
            'Off-site backups and update plans',
        ],
    ],
    [
        'gauge',
        'Performance',
        '1460925895917-afdab827c52f',
        'Analytics dashboard on a laptop',
        'Speed affects both conversions and search visibility. Pages are built lean and measured against Core Web Vitals before launch.',
        [
            'Responsive, compressed images (WebP/AVIF)',
            'Lazy loading below the fold',
            'Explicit image dimensions to prevent layout shift',
            'Caching and minimal third-party scripts',
            'Lighthouse checks on mobile',
        ],
    ],
    [
        'search-check',
        'Technical SEO',
        '1432888498266-38ffec3eaf0a',
        'Laptop and notes for SEO planning',
        'Search optimization starts in the code: crawlable HTML, logical URLs and accurate metadata make every page easier to index and understand.',
        [
            'One H1 and a logical heading hierarchy',
            'Unique titles, descriptions and canonicals',
            'XML sitemap and robots.txt',
            'JSON-LD for Person, Service, Article and more',
            'Breadcrumbs and internal links',
        ],
    ],
    [
        'accessibility',
        'Accessibility',
        '1573164713988-8665fc963095',
        'Person using a laptop',
        'Accessible websites work for more people and are usually better structured for search engines too.',
        [
            'Keyboard-navigable menus and dialogs',
            'Visible focus states',
            'Sufficient color contrast',
            'Descriptive alt text and labels',
            'Reduced-motion support for animations',
        ],
    ],
    [
        'sparkles',
        'Responsible AI',
        '1551288049-bebda4e38f71',
        'Analytics dashboard reviewed by a person',
        'AI should make people faster, not replace judgement. Every AI feature I build keeps a human in the loop and is transparent about what it does.',
        [
            'Clear labelling of AI-assisted features',
            'Review before publishing',
            'No fabricated facts, reviews or statistics',
            'Configurable providers and keys',
        ],
    ],
];

// [icon, title, text]
const PIPE: [string, string, string][] = [
    ['git-branch', 'Version control', 'Every change tracked in Git.'],
    ['flask-conical', 'Staging', 'Tested on a private copy of the site.'],
    ['list-checks', 'Checklist', 'Speed, SEO, forms and devices.'],
    ['rocket', 'Release', 'Deployed with a rollback plan.'],
    ['activity', 'Monitor', 'Uptime, errors and updates.'],
];

// [title, icon, items]
const STACK: [string, string, string[]][] = [
    ['Languages', 'code-xml', ['PHP', 'JavaScript', 'TypeScript', 'HTML', 'CSS']],
    ['CMS & builders', 'layout-template', ['WordPress', 'Elementor', 'Divi', 'WooCommerce', 'Gutenberg']],
    ['Frameworks', 'layers', ['Laravel', 'React', 'Next.js']],
    ['Data', 'database', ['MySQL', 'PostgreSQL', 'Redis']],
    ['SEO tools', 'search-check', ['Search Console', 'Bing Webmaster', 'Rank Math', 'Schema.org']],
    ['Workflow', 'git-branch', ['Git', 'GitHub', 'REST APIs', 'Figma']],
];

const HERO_POINTS: [string, string][] = [
    ['shield-check', 'Secure by default'],
    ['gauge', 'Performance first'],
    ['search-check', 'Search-ready structure'],
];

const H2 = 'm-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25]';
const LEAD = 'm-0 max-w-[760px] text-[15px] leading-[1.85] text-ink';

// Page-only keyframes from the prototype (the shared config only ships `rise`).
const KEYFRAMES =
    '@keyframes eng-fade{from{opacity:0}to{opacity:1}}@keyframes eng-flow{to{background-position:20px 0}}';

function Layers() {
    const [active, setActive] = useState(0);
    const [copied, setCopied] = useState(false);
    const layer = LAYERS[active];

    const copy = () => {
        try {
            void navigator.clipboard.writeText(layer.code).catch(() => undefined);
        } catch {
            /* clipboard unavailable — the label still confirms, as in the design */
        }
        setCopied(true);
    };

    return (
        <>
            <div className="relative grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-0">
                {LAYERS.map((l, i) => {
                    const on = i === active;
                    return (
                        <button
                            key={l.t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                                setActive(i);
                                setCopied(false);
                            }}
                            className="relative flex cursor-pointer flex-col items-center gap-3 border-0 bg-transparent px-3.5 py-[22px] text-center text-navy"
                        >
                            <span
                                aria-hidden
                                className={`absolute -right-1/2 left-1/2 top-[50px] h-0.5 animate-[eng-flow_.6s_linear_infinite] bg-[linear-gradient(90deg,#17896A_50%,transparent_50%)] bg-[length:10px_2px] ${
                                    i < 3 ? 'opacity-100' : 'opacity-0'
                                }`}
                            />
                            <span
                                className={`relative grid h-[60px] w-[60px] place-items-center rounded-full border-2 transition-all duration-300 ${
                                    on
                                        ? 'border-teal bg-teal shadow-[0_0_0_8px_rgba(23,137,106,0.12)]'
                                        : 'border-navy/[0.15] bg-white'
                                }`}
                            >
                                <Ic name={l.icon} size={24} invert={on} />
                            </span>
                            <span className="text-[12px] text-muted">Layer {i + 1}</span>
                            <span className="font-display text-[18px] font-semibold">{l.t}</span>
                        </button>
                    );
                })}
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-6">
                <div
                    key={layer.t}
                    className="flex animate-rise-slow flex-col gap-3.5 rounded-card bg-cream p-[clamp(22px,3vw,36px)]"
                >
                    <h3 className="m-0 font-display text-[22px] font-semibold">{layer.t}</h3>
                    <p className="m-0 text-[15px] leading-[1.85] text-body">{layer.long}</p>
                    {layer.points.map((pt) => (
                        <span key={pt} className="flex gap-2.5 text-[14.5px] leading-[1.6] text-body">
                            <Ic name="circle-check" size={17} className="mt-0.5 shrink-0" />
                            {pt}
                        </span>
                    ))}
                    <div className="mt-1 flex flex-wrap gap-1.5">
                        {layer.items.map((x) => (
                            <span
                                key={x}
                                className="flex h-7 items-center rounded-full bg-white px-2.5 text-[12.5px]"
                            >
                                {x}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="flex flex-col overflow-hidden rounded-card border border-navy/10 bg-white">
                    <div className="flex items-center justify-between border-b border-navy/[0.08] bg-field px-[18px] py-3">
                        <span className="flex gap-1.5" aria-hidden>
                            <span className="h-2.5 w-2.5 rounded-full bg-[#E5E1D8]" />
                            <span className="h-2.5 w-2.5 rounded-full bg-[#E5E1D8]" />
                            <span className="h-2.5 w-2.5 rounded-full bg-[#E5E1D8]" />
                        </span>
                        <span className="text-[12.5px] text-muted">{layer.file}</span>
                        <button
                            type="button"
                            onClick={copy}
                            className="flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md border border-navy/[0.12] bg-white px-2.5 font-sans text-[12px] text-navy"
                        >
                            <Ic name="copy" size={13} />
                            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                    </div>
                    <pre
                        key={layer.file}
                        className="m-0 animate-[eng-fade_.4s_ease_both] overflow-auto whitespace-pre px-[18px] py-5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[13px] leading-[1.75] text-navy"
                    >
                        <code>{layer.code}</code>
                    </pre>
                    <span className="mt-auto border-t border-navy/[0.06] px-[18px] py-2.5 text-[11.5px] text-muted">
                        Illustrative pattern — not taken from a client codebase
                    </span>
                </div>
            </div>
        </>
    );
}

export default function Engineering({ seo }: Props) {
    return (
        <SiteLayout active="engineering">
            <Seo seo={seo} />
            <style>{KEYFRAMES}</style>

            <section className="px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Engineering
                        </span>
                    </nav>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                        <div className="flex flex-col gap-[18px]">
                            <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                                <Ic name="cpu" size={16} />
                                Engineering
                            </span>
                            <h1
                                data-reveal="1"
                                data-delay="80"
                                className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                            >
                                How I Engineer Reliable WordPress Websites &amp; Plugins
                            </h1>
                            <p data-reveal="1" data-delay="160" className="m-0 text-[15.5px] leading-[1.85] text-ink">
                                Good engineering is mostly invisible: pages that load quickly, forms that never
                                silently fail, plugins that update without breaking anything and content that search
                                engines understand. This page explains the architecture, standards and tools behind
                                my work — for clients who want to know what they are getting, and for developers who
                                want to collaborate.
                            </p>
                            <div data-reveal="1" data-delay="240" className="mt-1.5 grid grid-cols-3 gap-3">
                                {HERO_POINTS.map(([icon, label]) => (
                                    <div key={label} className="flex flex-col gap-1.5 rounded-card bg-white p-4">
                                        <Ic name={icon} size={20} />
                                        <span className="text-[13px] leading-[1.4]">{label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div
                            data-reveal="1"
                            data-delay="200"
                            className="relative aspect-[1/0.9] overflow-hidden rounded-card bg-white shadow-card"
                        >
                            <img
                                data-parallax="0.04"
                                src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=75&auto=format&fit=crop"
                                alt="Source code in an editor on a developer's screen"
                                width={1200}
                                height={800}
                                className="absolute inset-x-0 inset-y-[-6%] h-[112%] w-full object-cover"
                            />
                            <span className="pointer-events-none absolute left-4 top-4 flex h-7 items-center rounded-full bg-cream px-2.5 text-[12px] text-body">
                                Clean, reviewed code
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <section
                aria-labelledby="h-layers"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="h-layers" data-reveal="1" className={H2}>
                            The Architecture in Four Layers
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            Every project — a clinic website, a plugin or a SaaS dashboard — is organized into the
                            same layers. Keeping them separate makes the system easier to test, secure and change.
                            Select a layer.
                        </p>
                    </div>
                    <Layers />
                </div>
            </section>

            <section aria-labelledby="h-standards" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-[clamp(56px,7vw,96px)]">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="h-standards" data-reveal="1" className={H2}>
                            Engineering Standards
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            Five areas I check on every project before it is considered finished.
                        </p>
                    </div>
                    {STD.map(([icon, t, id, alt, d, items], k) => (
                        <div
                            key={t}
                            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-[clamp(28px,4vw,56px)]"
                        >
                            <div
                                data-reveal="1"
                                className={`relative aspect-[16/11] overflow-hidden rounded-card shadow-[0_10px_30px_-12px_rgba(13,21,44,0.18)] ${
                                    k % 2 ? 'order-2' : ''
                                }`}
                            >
                                <img
                                    src={UN(id)}
                                    alt={alt}
                                    width={1000}
                                    height={688}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-1000 ease-[ease] hover:scale-105"
                                />
                                <span className="absolute left-4 top-4 grid h-[52px] w-[52px] place-items-center rounded-full bg-white">
                                    <Ic name={icon} size={22} />
                                </span>
                            </div>
                            <div className="flex flex-col gap-3.5">
                                <span data-reveal="1" className="text-[13px] text-teal">
                                    Standard {`0${k + 1}`}
                                </span>
                                <h3
                                    data-reveal="1"
                                    className="m-0 font-display text-[clamp(22px,2.4vw,30px)] font-semibold leading-[1.3]"
                                >
                                    {t}
                                </h3>
                                <p data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-body">
                                    {d}
                                </p>
                                <div
                                    data-reveal="1"
                                    className="mt-1 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-[18px] gap-y-2.5"
                                >
                                    {items.map((x) => (
                                        <span key={x} className="flex gap-2.5 text-[14px] leading-[1.55] text-body">
                                            <Ic name="check" size={16} className="mt-0.5 shrink-0" />
                                            {x}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section
                aria-labelledby="h-workflow"
                className="border-y border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2 id="h-workflow" data-reveal="1" className={H2}>
                            From Code to Production
                        </h2>
                        <p data-reveal="1" className={LEAD}>
                            Changes never go straight to a live website. Every update moves through version control,
                            a staging environment and a checklist before release.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-stretch justify-center gap-2.5">
                        {PIPE.map(([icon, t, d], k) => (
                            <div
                                key={t}
                                data-reveal="1"
                                data-delay={String(k * 80)}
                                className="flex items-center gap-2.5"
                            >
                                <div className="flex w-[190px] flex-col gap-2.5 rounded-card bg-cream p-5">
                                    <span className="grid h-11 w-11 place-items-center rounded-full bg-teal">
                                        <Ic name={icon} size={20} invert />
                                    </span>
                                    <span className="font-display text-[16px] font-semibold">{t}</span>
                                    <span className="text-[13px] leading-[1.6] text-ink">{d}</span>
                                </div>
                                {k < PIPE.length - 1 && <Ic name="chevron-right" size={20} />}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section aria-labelledby="h-stack" className="px-6 py-[clamp(72px,8vw,110px)]">
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-start gap-[clamp(32px,5vw,64px)]">
                    <div className="flex flex-col gap-4">
                        <h2 id="h-stack" data-reveal="1" className={H2}>
                            Technology Stack
                        </h2>
                        <p data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-ink">
                            The technologies I use, grouped by role. For client sites, WordPress remains the core
                            because it is flexible, well supported and easy for teams to manage. Laravel and React
                            are used for SaaS products and custom dashboards.
                        </p>
                        <div data-reveal="1" className="mt-1.5 aspect-[16/10] overflow-hidden rounded-card">
                            <img
                                src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=900&q=75&auto=format&fit=crop"
                                alt="Server infrastructure"
                                width={900}
                                height={563}
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                    <div data-reveal="1" className="overflow-hidden rounded-card bg-white shadow-card-soft">
                        {STACK.map(([t, icon, items]) => (
                            <div
                                key={t}
                                className="grid grid-cols-[minmax(150px,0.7fr)_1fr] items-center gap-4 border-b border-navy/[0.08] px-5 py-[18px]"
                            >
                                <span className="flex items-center gap-2.5 text-[14.5px] font-medium">
                                    <span className="grid h-[34px] w-[34px] place-items-center rounded-lg bg-mint-soft">
                                        <Ic name={icon} size={16} />
                                    </span>
                                    {t}
                                </span>
                                <span className="flex flex-wrap gap-1.5">
                                    {items.map((x) => (
                                        <span
                                            key={x}
                                            className="flex h-7 items-center rounded-full bg-cream px-2.5 text-[12.5px]"
                                        >
                                            {x}
                                        </span>
                                    ))}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="px-6 pb-[clamp(24px,3vw,40px)]">
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-5">
                    <a
                        href="/lab"
                        data-reveal="1"
                        data-cursor="Play"
                        className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-card p-6 text-white"
                    >
                        <img
                            src="/images/screenshots/current-site-full-page.png"
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover object-top"
                        />
                        <span className="absolute inset-0 bg-[linear-gradient(transparent_30%,rgba(13,21,44,0.85))]" />
                        <span className="relative flex items-center gap-2 font-display text-[22px] font-semibold">
                            <Ic name="flask-conical" size={20} invert />
                            Visit the Lab
                        </span>
                        <span className="relative mt-1.5 text-[14px] text-[#E6E8F0]">
                            Interactive motion, canvas and typography experiments.
                        </span>
                    </a>
                    <a
                        href="/products"
                        data-reveal="1"
                        data-delay="90"
                        data-cursor="Open"
                        className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-card p-6 text-white"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=900&q=75&auto=format&fit=crop"
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 bg-[linear-gradient(transparent_30%,rgba(13,21,44,0.85))]" />
                        <span className="relative flex items-center gap-2 font-display text-[22px] font-semibold">
                            <Ic name="plug" size={20} invert />
                            See the plugins
                        </span>
                        <span className="relative mt-1.5 text-[14px] text-[#E6E8F0]">
                            Four plugins built to WordPress.org standards.
                        </span>
                    </a>
                </div>
            </section>
        </SiteLayout>
    );
}
