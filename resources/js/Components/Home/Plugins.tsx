import { Ic } from '@/Components/Site/Ic';
import { Product } from '@/types/site';
import { useState } from 'react';
import { homePlugin } from './homeData';

export default function Plugins({ products }: { products: Product[] }) {
    const [idx, setIdx] = useState(0);
    const plugins = products.map(homePlugin);
    const prod = plugins[Math.min(idx, plugins.length - 1)];

    if (!prod) return null;

    return (
        <section
            id="products"
            aria-labelledby="h-products"
            className="border-y border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
        >
            <style>{'@keyframes home-fade{from{opacity:0}to{opacity:1}}'}</style>
            <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
                <div className="flex flex-col items-center gap-[18px] text-center">
                    <h2
                        id="h-products"
                        data-reveal="1"
                        className="m-0 max-w-[720px] text-balance font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-navy"
                    >
                        WordPress Plugins I've Built and Published
                    </h2>
                    <p data-reveal="1" className="m-0 max-w-[760px] text-[15px] leading-[1.8] text-ink">
                        Four plugins approved on the official WordPress.org directory — tools for AI writing, SEO,
                        security and lead management.
                    </p>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(24px,4vw,56px)]">
                    <div data-reveal="1" className="relative aspect-[1/0.9] overflow-hidden rounded-card bg-cream">
                        <img
                            key={prod.slug}
                            src={prod.photo}
                            alt={prod.photoAlt}
                            width={1000}
                            height={900}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover [animation:home-fade_.5s_ease_both]"
                        />
                        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-card bg-white/[0.94] p-3.5 shadow-[0_10px_30px_-12px_rgba(13,21,44,0.3)]">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-teal">
                                <Ic name={prod.icon} size={20} invert />
                            </span>
                            <span className="flex flex-col gap-0.5">
                                <span className="font-display text-[15px] font-semibold text-navy">{prod.name}</span>
                                <span className="text-[12.5px] text-muted">Approved on WordPress.org</span>
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        {plugins.map((p, i) => {
                            const on = p.slug === prod.slug;
                            return (
                                <div key={p.slug} className="border-t border-navy/10">
                                    <h3 className="m-0">
                                        <button
                                            type="button"
                                            onClick={() => setIdx(i)}
                                            aria-expanded={on}
                                            aria-controls={`plugin-${p.slug}`}
                                            className="flex w-full items-center gap-4 border-0 bg-transparent py-5 text-left text-navy"
                                        >
                                            <span
                                                className={`grid h-12 w-12 shrink-0 place-items-center rounded-[10px] transition-colors duration-300 ${
                                                    on ? 'bg-teal' : 'bg-cream'
                                                }`}
                                            >
                                                <Ic name={p.icon} size={22} invert={on} />
                                            </span>
                                            <span className="flex flex-1 flex-col gap-[3px]">
                                                <span className="font-display text-[19px] font-semibold">{p.name}</span>
                                                <span className="font-sans text-[13.5px] font-normal text-muted">
                                                    {p.tag}
                                                </span>
                                            </span>
                                            <Ic
                                                name="plus"
                                                size={18}
                                                className={`transition-transform duration-300 ${on ? 'rotate-45' : ''}`}
                                            />
                                        </button>
                                    </h3>
                                    {/* Collapsed panels stay in the DOM so crawlers can read every plugin. */}
                                    <div id={`plugin-${p.slug}`} hidden={!on}>
                                        <div className="flex animate-rise flex-col gap-3.5 pb-[22px] pl-16">
                                            <p className="m-0 text-[14.5px] leading-[1.75] text-body">{p.desc}</p>
                                            <div className="flex flex-wrap gap-2">
                                                {p.features.map((f) => (
                                                    <span
                                                        key={f}
                                                        className="flex h-[30px] items-center rounded-full bg-cream px-3 text-[12.5px] text-body"
                                                    >
                                                        {f}
                                                    </span>
                                                ))}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-4">
                                                <a
                                                    href={`/products/${p.slug}`}
                                                    aria-label={`${p.name} details`}
                                                    className="flex h-10 items-center rounded-full bg-navy px-5 text-[12.5px] font-medium tracking-[0.06em] text-white hover:text-white"
                                                >
                                                    DETAILS
                                                </a>
                                                <a
                                                    href={p.url}
                                                    target="_blank"
                                                    rel="noopener"
                                                    className="text-[13px] font-medium tracking-[0.04em] text-teal hover:text-navy"
                                                >
                                                    WORDPRESS.ORG ↗
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
