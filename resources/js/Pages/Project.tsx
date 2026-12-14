import SiteLayout from '@/Layouts/SiteLayout';
import Seo from '@/Components/Site/Seo';
import { Ic, MI } from '@/Components/Site/Ic';
import { featsOf, hasLiveSite, workHref } from '@/Components/Work/shared';
import { Project as ProjectRecord, SeoProps } from '@/types/site';

type Props = { project: ProjectRecord; projects: ProjectRecord[]; seo: SeoProps };

const CHIP = 'flex h-[34px] items-center gap-1.5 rounded-full bg-white px-3 text-[13px]';
const H2 = 'm-0 font-display text-[clamp(24px,2.4vw,30px)] font-semibold';

export default function Project({ project: p, projects, seo }: Props) {
    const live = hasLiveSite(p);
    const feats = featsOf(p);

    const meta: [string, string, string][] = [
        ...(live ? [['globe', 'Live website', p.domain] as [string, string, string]] : []),
        ['building-2', 'Client', p.n],
        ['briefcase', 'Industry', p.ind],
        ['map-pin', 'Location', p.loc],
        ['wrench', 'Services', p.concept ? 'Design concept' : 'Web design · Development · SEO'],
        ['layout-template', 'Platform', 'WordPress'],
    ];

    const related = projects
        .filter((w) => w.slug !== p.slug && (w.type === p.type || w.cat === p.cat))
        .slice(0, 3);

    // Previous / next wrap around the published list, in its display order.
    const n = projects.length;
    const at = Math.max(
        0,
        projects.findIndex((w) => w.slug === p.slug),
    );
    const prevHref = n ? workHref(projects[(at - 1 + n) % n]) : '/work';
    const nextHref = n ? workHref(projects[(at + 1) % n]) : '/work';

    return (
        <SiteLayout active="work">
            <Seo seo={seo} />

            <article>
                <section className="px-6 pb-[clamp(40px,5vw,64px)] pt-[clamp(40px,6vw,72px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                        <nav
                            aria-label="Breadcrumb"
                            className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
                        >
                            <a href="/" className="text-muted hover:text-navy">
                                Home
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <a href="/work" className="text-muted hover:text-navy">
                                Work
                            </a>
                            <Ic name="chevron-right" size={13} />
                            <span className="text-navy" aria-current="page">
                                {p.n}
                            </span>
                        </nav>

                        <div className="flex animate-[rise_.6s_ease_both] flex-col items-center gap-4 text-center motion-reduce:animate-none">
                            <span className="flex items-center gap-2 text-sm text-teal">
                                <Ic name={p.icon} size={16} />
                                {p.ind}
                            </span>
                            <h1 className="m-0 font-display text-[clamp(34px,4.4vw,54px)] font-semibold leading-[1.12]">
                                {p.n}
                            </h1>
                            <p className="m-0 max-w-[720px] text-base leading-[1.75] text-ink">{p.summary}</p>
                            <div className="flex flex-wrap justify-center gap-2">
                                <span className={CHIP}>
                                    <Ic name="map-pin" size={14} />
                                    {p.loc}
                                </span>
                                <span className={CHIP}>
                                    <Ic name="folder" size={14} />
                                    {p.cat}
                                </span>
                                <span className={CHIP}>
                                    <Ic name="layers" size={14} />
                                    WordPress
                                </span>
                            </div>
                            {live && (
                                <a
                                    href={p.url}
                                    target="_blank"
                                    rel="noopener"
                                    data-magnetic="1"
                                    className="flex h-12 items-center gap-2 rounded-full bg-teal px-[26px] text-[13px] font-medium tracking-[0.06em] text-white transition-transform duration-[250ms] ease-in-out hover:text-white"
                                >
                                    <Ic name="external-link" size={15} invert />
                                    VISIT LIVE SITE · {p.domain}
                                </a>
                            )}
                        </div>

                        {/* Laptop mockup shown whole at full resolution, never cropped (owner request). */}
                        <div className="mt-3 flex flex-col items-center">
                            <img
                                src={p.img}
                                alt={`${p.n} website homepage on a laptop`}
                                width={1200}
                                height={800}
                                className="block h-auto w-full max-w-[1100px] animate-[rise_1s_.2s_cubic-bezier(.2,.7,.2,1)_both] object-contain drop-shadow-[0_30px_40px_rgba(13,21,44,0.18)] motion-reduce:animate-none"
                            />
                        </div>
                    </div>
                </section>

                <section className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-[clamp(32px,5vw,64px)]">
                        {/* Sticky only once the two columns sit side by side, so it never overlaps the
                            content when the layout stacks on small screens. */}
                        <aside className="flex max-w-[340px] flex-[1_1_280px] flex-col gap-3.5 min-[900px]:sticky min-[900px]:top-[130px]">
                            <div className="flex flex-col gap-3.5 rounded-card bg-cream p-[22px]">
                                <h2 className="m-0 font-display text-base font-semibold">Project details</h2>
                                {meta.map(([icon, k, v]) => (
                                    <div key={k} className="flex items-start gap-2.5">
                                        <Ic name={icon} size={16} className="mt-0.5" />
                                        <span className="flex flex-col gap-0.5">
                                            <span className="text-xs text-muted">{k}</span>
                                            <span className="text-sm">{v}</span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex flex-col gap-2.5 rounded-card border border-navy/10 p-[22px]">
                                <h2 className="m-0 font-display text-base font-semibold">Technologies</h2>
                                <div className="flex flex-wrap gap-1.5">
                                    {p.stack.map((t) => (
                                        <span
                                            key={t}
                                            className="flex h-7 items-center rounded-full bg-cream px-2.5 text-[12.5px]"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            {live && (
                                <a
                                    href={p.url}
                                    target="_blank"
                                    rel="noopener"
                                    data-magnetic="1"
                                    className="flex h-12 items-center justify-center gap-2 rounded-full bg-navy text-[12.5px] font-medium tracking-[0.06em] text-white transition-transform duration-[250ms] ease-in-out hover:text-white"
                                >
                                    <Ic name="external-link" size={15} invert />
                                    VISIT LIVE WEBSITE
                                </a>
                            )}
                            <a
                                href="/contact"
                                className="flex h-12 items-center justify-center rounded-full bg-teal text-[12.5px] font-medium tracking-[0.06em] text-white hover:text-white"
                            >
                                START A SIMILAR PROJECT
                            </a>
                        </aside>

                        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-9">
                            <div className="flex flex-col gap-3.5">
                                <h2 data-reveal="1" className={H2}>
                                    Overview
                                </h2>
                                <p data-reveal="1" className="m-0 text-[15.5px] leading-[1.85] text-body">
                                    {p.summary} The project focused on presenting services clearly, building trust
                                    with new visitors and giving the business a website its team can maintain.
                                </p>
                            </div>

                            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-4">
                                <div data-reveal="1" className="flex flex-col gap-2.5 rounded-card bg-cream p-6">
                                    <h3 className="m-0 flex items-center gap-2.5 font-display text-lg font-semibold">
                                        <Ic name="circle-alert" size={19} />
                                        The challenge
                                    </h3>
                                    <p className="m-0 text-[14.5px] leading-[1.8] text-body">{p.challenge}</p>
                                </div>
                                <div
                                    data-reveal="1"
                                    data-delay="80"
                                    className="flex flex-col gap-2.5 rounded-card bg-mint-soft p-6"
                                >
                                    <h3 className="m-0 flex items-center gap-2.5 font-display text-lg font-semibold">
                                        <Ic name="route" size={19} />
                                        The approach
                                    </h3>
                                    <p className="m-0 text-[14.5px] leading-[1.8] text-body">{p.approach}</p>
                                </div>
                            </div>

                            {p.photo && (
                                <div data-reveal="1" className="aspect-[21/9] overflow-hidden rounded-card">
                                    <img
                                        src={p.photo}
                                        alt={`${p.ind} — industry context`}
                                        width={1400}
                                        height={600}
                                        loading="lazy"
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                            )}

                            <div className="flex flex-col gap-4">
                                <h2 data-reveal="1" className={H2}>
                                    What was built
                                </h2>
                                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3">
                                    {feats.map((f) => (
                                        <div
                                            key={f.t}
                                            data-reveal="1"
                                            data-delay={f.delay}
                                            className="flex gap-3.5 rounded-card border border-navy/[0.08] p-[18px]"
                                        >
                                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-mint-soft">
                                                <MI name={f.icon} size={18} />
                                            </span>
                                            <span className="flex flex-col gap-1">
                                                <h3 className="m-0 text-[15px] font-medium">{f.t}</h3>
                                                <span className="text-[13.5px] leading-[1.6] text-ink">{f.d}</span>
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {p.shot && (
                                <div className="flex flex-col gap-3.5">
                                    <h2 data-reveal="1" className={H2}>
                                        Page detail
                                    </h2>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div
                                            data-reveal="1"
                                            className="aspect-[4/3] overflow-hidden rounded-card bg-sand"
                                        >
                                            <img
                                                src={p.shot}
                                                alt={`${p.n} header detail`}
                                                loading="lazy"
                                                className="h-full w-full origin-top-left scale-[1.6] object-cover object-left-top"
                                            />
                                        </div>
                                        <div
                                            data-reveal="1"
                                            data-delay="80"
                                            className="aspect-[4/3] overflow-hidden rounded-card bg-sand"
                                        >
                                            <img
                                                src={p.shot}
                                                alt={`${p.n} content detail`}
                                                loading="lazy"
                                                className="h-full w-full scale-150 object-cover object-[center_60%]"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div
                                data-reveal="1"
                                className="flex gap-3.5 rounded-card border border-dashed border-navy/[0.22] p-6"
                            >
                                <Ic name="info" size={20} className="shrink-0" />
                                <span className="text-sm leading-[1.7] text-ink">
                                    Results and outcomes are left out on purpose. Add only verified metrics (traffic,
                                    enquiries, rankings) from the dashboard once confirmed with the client.
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="h-related" className="px-6 py-[clamp(56px,7vw,96px)]">
                    <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2
                                id="h-related"
                                className="m-0 font-display text-[clamp(24px,2.6vw,32px)] font-semibold"
                            >
                                Related projects
                            </h2>
                            <div className="flex gap-2.5">
                                <a
                                    href={prevHref}
                                    aria-label="Previous project"
                                    className="grid h-[46px] w-[46px] place-items-center rounded-full border border-navy/[0.18]"
                                >
                                    <Ic name="arrow-left" size={18} />
                                </a>
                                <a
                                    href={nextHref}
                                    aria-label="Next project"
                                    className="grid h-[46px] w-[46px] place-items-center rounded-full bg-navy"
                                >
                                    <Ic name="arrow-right" size={18} invert />
                                </a>
                            </div>
                        </div>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-7">
                            {related.map((w) => (
                                <a
                                    key={w.slug}
                                    href={workHref(w)}
                                    data-cursor="View"
                                    className="flex flex-col gap-3 text-navy hover:text-navy"
                                >
                                    <span className="block aspect-[3/2] overflow-hidden rounded-card bg-white">
                                        <img
                                            src={w.img}
                                            alt={w.n}
                                            width={1200}
                                            height={800}
                                            loading="lazy"
                                            className="h-full w-full object-contain transition-transform duration-[800ms] ease-in-out hover:scale-[1.06] motion-reduce:transition-none"
                                        />
                                    </span>
                                    <span className="font-display text-[17px] font-semibold">{w.n}</span>
                                    <span className="-mt-1.5 text-[13px] text-muted">{w.ind}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            </article>
        </SiteLayout>
    );
}
