import Ic from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { Product, SeoProps } from '@/types/site';

type Props = { products: Product[]; seo: SeoProps };

const BEST: Record<string, string> = {
    'fusionwrite-ai': 'Bloggers and businesses publishing regular content',
    'mass-meta-creator-ai': 'Sites with many pages missing meta descriptions',
    'nexcode-shield': 'Any WordPress site needing basic hardening',
    'nexus-lead-suite': 'Service businesses collecting enquiries',
};
const API: Record<string, string> = {
    'fusionwrite-ai': 'Yes (AI provider)',
    'mass-meta-creator-ai': 'Yes (AI provider)',
    'nexcode-shield': 'No',
    'nexus-lead-suite': 'No',
};

const HERO_CHIPS = [
    { icon: 'feather', label: 'FusionWrite AI' },
    { icon: 'tags', label: 'Mass Meta Creator AI' },
    { icon: 'shield-check', label: 'Nexcode Shield' },
    { icon: 'magnet', label: 'Nexus Lead Suite' },
];

const TRUST = [
    { icon: 'badge-check', label: 'Approved on WordPress.org' },
    { icon: 'shield-check', label: 'Security-reviewed code' },
    { icon: 'heart-handshake', label: 'Free to install' },
];

const href = (p: Product) => `/products/${p.slug}`;
const TH = 'px-[18px] py-3.5 font-display font-semibold';
const TD = 'border-t border-navy/[0.08] px-[18px] py-3.5';

export default function Products({ products, seo }: Props) {
    return (
        <SiteLayout active="products">
            <Seo seo={seo} />

            <section className="px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Products
                        </span>
                    </nav>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                        <div className="flex flex-col gap-[18px]">
                            <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                                <Ic name="package" size={16} />
                                Products
                            </span>
                            <h1
                                data-reveal="1"
                                data-delay="80"
                                className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                            >
                                WordPress Plugins Published on WordPress.org
                            </h1>
                            <p data-reveal="1" data-delay="160" className="m-0 text-[15.5px] leading-[1.85] text-ink">
                                Four plugins designed, developed and approved through the official WordPress.org review
                                process. Each one started as a real client problem — writing content faster, generating
                                SEO metadata at scale, hardening security and managing leads — and was turned into a
                                reusable, free tool for the WordPress community.
                            </p>
                            <div data-reveal="1" data-delay="240" className="mt-1 flex flex-wrap gap-4">
                                {TRUST.map((t) => (
                                    <span key={t.label} className="flex items-center gap-2 text-sm">
                                        <Ic name={t.icon} size={18} className="shrink-0" />
                                        {t.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div
                            data-reveal="1"
                            data-delay="200"
                            className="relative aspect-[1/0.85] overflow-hidden rounded-card bg-white shadow-card"
                        >
                            <img
                                data-parallax="0.04"
                                src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=75&auto=format&fit=crop"
                                alt="Developer writing WordPress plugin code on a laptop"
                                width={1200}
                                height={1020}
                                className="absolute inset-x-0 inset-y-[-6%] h-[112%] w-full object-cover"
                            />
                            {/* Plugin names instead of screenshots: the design has no fabricated product shots. */}
                            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                                {HERO_CHIPS.map((c) => (
                                    <span
                                        key={c.label}
                                        className="flex h-9 items-center gap-2 rounded-full bg-white/95 px-3 text-[13px] text-navy shadow-[0_8px_20px_-10px_rgba(13,21,44,0.35)]"
                                    >
                                        <Ic name={c.icon} size={15} className="shrink-0" />
                                        {c.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section aria-label="Plugins" className="px-6 pb-[clamp(72px,8vw,110px)]">
                <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,520px),1fr))] gap-7">
                    {products.map((p, i) => (
                        <a
                            key={p.slug}
                            href={href(p)}
                            data-reveal="1"
                            data-delay={(i % 2) * 90}
                            data-cursor="Open"
                            className="flex flex-col overflow-hidden rounded-card bg-white text-navy shadow-card transition-[transform,box-shadow] duration-[350ms] ease-[ease] hover:-translate-y-1.5 hover:text-navy hover:shadow-[0_24px_44px_-18px_rgba(13,21,44,0.24)]"
                        >
                            {/* Whole photo visible (owner request): contained in the frame, never cropped. */}
                            <span className="block aspect-[3/2] bg-sand">
                                <img
                                    src={p.photo}
                                    alt={p.name}
                                    width={1400}
                                    height={933}
                                    loading="lazy"
                                    className="block h-full w-full object-contain object-center"
                                />
                            </span>
                            <span className="flex flex-col gap-2.5 p-6">
                                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[14px] bg-teal shadow-[0_10px_20px_-10px_rgba(13,21,44,0.4)]">
                                    <Ic name={p.icon} size={26} invert className="block object-contain" />
                                </span>
                                <span className="flex items-center justify-between gap-2.5">
                                    <span className="font-display text-[22px] font-semibold">{p.name}</span>
                                    <span className="flex h-[26px] shrink-0 items-center rounded-full bg-mint-soft px-2.5 text-xs text-teal">
                                        {p.cat}
                                    </span>
                                </span>
                                <span className="text-[14.5px] text-navy">{p.tag}</span>
                                <span className="text-sm leading-[1.75] text-ink">{p.desc}</span>
                                <span className="mt-1 flex flex-wrap gap-1.5">
                                    {p.features.map((f) => (
                                        <span
                                            key={f[1]}
                                            className="flex h-7 items-center rounded-full border border-navy/10 px-2.5 text-xs text-body"
                                        >
                                            {f[1]}
                                        </span>
                                    ))}
                                </span>
                                <span className="mt-2 flex items-center gap-1.5 text-[12.5px] font-medium tracking-[0.06em] text-teal">
                                    VIEW PRODUCT <Ic name="arrow-right" size={14} />
                                </span>
                            </span>
                        </a>
                    ))}
                </div>
            </section>

            <section
                aria-labelledby="h-compare"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-9">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <h2
                            id="h-compare"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold leading-tight"
                        >
                            Which Plugin Do You Need?
                        </h2>
                        <p data-reveal="1" className="m-0 max-w-[720px] text-[15px] leading-[1.85] text-ink">
                            A quick comparison of what each plugin is for and who it helps most.
                        </p>
                    </div>
                    <div data-reveal="1" className="overflow-x-auto rounded-card border border-navy/10">
                        <table className="w-full min-w-[720px] border-collapse text-sm">
                            <thead>
                                <tr className="bg-cream text-left">
                                    <th scope="col" className={TH}>
                                        Plugin
                                    </th>
                                    <th scope="col" className={TH}>
                                        Best for
                                    </th>
                                    <th scope="col" className={TH}>
                                        Category
                                    </th>
                                    <th scope="col" className={TH}>
                                        Needs API key
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((p) => (
                                    <tr key={p.slug}>
                                        <td className={TD}>
                                            <a
                                                href={href(p)}
                                                className="flex items-center gap-2.5 font-medium text-navy hover:text-navy"
                                            >
                                                <Ic name={p.icon} size={17} className="shrink-0 object-contain" />
                                                {p.name}
                                            </a>
                                        </td>
                                        <td className={`${TD} text-body`}>{BEST[p.slug] ?? p.tag}</td>
                                        <td className={`${TD} text-body`}>{p.cat}</td>
                                        <td className={`${TD} text-body`}>{API[p.slug] ?? 'No'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-[clamp(28px,4vw,56px)]">
                        <div data-reveal="1" className="aspect-[16/10] overflow-hidden rounded-card">
                            <img
                                src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&q=75&auto=format&fit=crop"
                                alt="Source code on a screen"
                                width={1000}
                                height={625}
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div className="flex flex-col gap-3.5">
                            <h2
                                data-reveal="1"
                                className="m-0 font-display text-[clamp(24px,2.6vw,32px)] font-semibold leading-[1.3]"
                            >
                                Built to WordPress.org standards
                            </h2>
                            <p data-reveal="1" className="m-0 text-[15px] leading-[1.85] text-body">
                                Every plugin follows the WordPress.org plugin guidelines: sanitized input, escaped
                                output, nonce and capability checks, prefixed functions and no hidden tracking. API keys
                                stay on the server and are never exposed in the browser.
                            </p>
                            <a
                                data-reveal="1"
                                href="/engineering"
                                className="flex items-center gap-1.5 text-[13px] font-medium tracking-[0.04em] text-teal hover:text-navy"
                            >
                                READ ABOUT MY ENGINEERING APPROACH <Ic name="arrow-right" size={14} />
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
