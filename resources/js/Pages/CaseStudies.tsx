import { Ic } from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { Project, SeoProps } from '@/types/site';

type Props = { projects: Project[]; seo: SeoProps };

// The projects written up as case studies, in display order.
const PICK = [
    'brazos-smiles',
    'abbasi-law-office',
    'lifetime-primary-care',
    'premier-oncology',
    'care-plus-emergency-room',
    'gentle-pediatrics',
];

const PARTS: [string, string, string][] = [
    ['file-text', 'Brief', 'Who the client is and what they asked for.'],
    ['circle-alert', 'Challenge', 'Constraints, problems and risks.'],
    ['route', 'Approach', 'Structure, design and SEO decisions.'],
    ['hammer', 'Build', 'Pages, features and technology.'],
    ['images', 'Visuals', 'Screens and details from the live site.'],
    ['trending-up', 'Outcome', 'Verified results only.'],
];

export default function CaseStudies({ projects, seo }: Props) {
    const cases = PICK.map((slug) => projects.find((p) => p.slug === slug)).filter((p): p is Project => !!p);

    return (
        <SiteLayout active="work">
            <Seo seo={seo} />

            <section className="px-6 pb-[clamp(40px,5vw,64px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <a href="/work" className="text-muted hover:text-navy">
                            Work
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            Case studies
                        </span>
                    </nav>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-end gap-[clamp(28px,4vw,56px)]">
                        <div className="flex flex-col gap-4">
                            <span data-reveal="1" className="flex items-center gap-2 text-[15px] text-teal">
                                <Ic name="book-open" size={16} />
                                Case studies
                            </span>
                            <h1
                                data-reveal="1"
                                data-delay="80"
                                className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                            >
                                Project Case Studies: Problem, Process &amp; Build
                            </h1>
                        </div>
                        <p data-reveal="1" data-delay="160" className="m-0 text-[15.5px] leading-[1.85] text-ink">
                            Case studies go deeper than portfolio entries: the brief, the constraints, the decisions
                            made along the way and how the finished website is structured. Outcomes are only published
                            once verified with the client.
                        </p>
                    </div>
                </div>
            </section>

            <section className="px-6 pb-[clamp(72px,8vw,110px)]">
                <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
                    {cases.map((c, i) => {
                        const href = `/work/${c.slug}`;
                        return (
                            <article
                                key={c.slug}
                                data-reveal="1"
                                className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] overflow-hidden rounded-card bg-white shadow-card"
                            >
                                <a
                                    href={href}
                                    data-cursor="Read"
                                    aria-label={`Read the ${c.n} case study`}
                                    className={`relative block min-h-[340px] overflow-hidden bg-cream ${i % 2 ? 'order-2' : ''}`}
                                >
                                    <img
                                        src={c.img}
                                        alt={`${c.n} website on a laptop`}
                                        width={1200}
                                        height={800}
                                        loading={i === 0 ? undefined : 'lazy'}
                                        className="absolute inset-0 box-border h-full w-full object-contain px-[clamp(20px,3vw,40px)] pb-[120px] pt-[clamp(20px,3vw,40px)] transition-transform duration-1000 ease-in-out hover:scale-105"
                                    />
                                    <span className="absolute bottom-4 right-4 aspect-square w-[120px] overflow-hidden rounded-card border-4 border-white">
                                        <img
                                            src={c.photo}
                                            alt=""
                                            width={120}
                                            height={120}
                                            loading="lazy"
                                            className="h-full w-full object-cover"
                                        />
                                    </span>
                                </a>
                                <div className="flex flex-col gap-3.5 p-[clamp(22px,3vw,40px)]">
                                    <span className="flex items-center gap-2 text-[13px] text-teal">
                                        <Ic name={c.icon} size={15} />
                                        {c.concept ? 'Concept · ' : ''}
                                        {c.ind} · {c.loc}
                                    </span>
                                    <h2 className="m-0 font-display text-[clamp(22px,2.4vw,30px)] font-semibold leading-tight">
                                        {c.n}
                                    </h2>
                                    <div className="flex flex-col gap-2.5">
                                        <div className="flex gap-3">
                                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cream">
                                                <Ic name="circle-alert" size={15} />
                                            </span>
                                            <span className="text-[14.5px] leading-[1.75] text-body">
                                                <strong className="font-medium text-navy">Challenge.</strong> {c.challenge}
                                            </span>
                                        </div>
                                        <div className="flex gap-3">
                                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint-soft">
                                                <Ic name="route" size={15} />
                                            </span>
                                            <span className="text-[14.5px] leading-[1.75] text-body">
                                                <strong className="font-medium text-navy">Approach.</strong> {c.approach}
                                            </span>
                                        </div>
                                        {/* Outcomes are published only once verified with the client — never invented. */}
                                        <div className="flex gap-3">
                                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FFF6DA]">
                                                <Ic name="trending-up" size={15} />
                                            </span>
                                            <span className="text-[14.5px] leading-[1.75] text-muted">
                                                <strong className="font-medium text-navy">Outcome.</strong> To be added
                                                once verified with the client.
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {c.stack.map((t) => (
                                            <span
                                                key={t}
                                                className="flex h-7 items-center rounded-full bg-cream px-2.5 text-xs"
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                    <a
                                        href={href}
                                        className="mt-auto flex h-11 items-center gap-2 self-start rounded-full bg-navy px-5 text-[12.5px] tracking-[0.06em] text-white hover:text-white"
                                    >
                                        READ FULL CASE STUDY <Ic name="arrow-right" size={14} invert />
                                    </a>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            <section
                aria-labelledby="h-structure"
                className="border-t border-navy/[0.06] bg-white px-6 py-[clamp(72px,8vw,110px)]"
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-9">
                    <div className="flex flex-col items-center gap-3.5 text-center">
                        <h2
                            id="h-structure"
                            data-reveal="1"
                            className="m-0 font-display text-[clamp(28px,3vw,38px)] font-semibold"
                        >
                            How Each Case Study Is Structured
                        </h2>
                        <p data-reveal="1" className="m-0 max-w-[720px] text-[15px] leading-[1.85] text-ink">
                            A consistent format makes projects easy to compare and easy for search engines and AI tools
                            to summarize accurately.
                        </p>
                    </div>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3.5">
                        {PARTS.map(([icon, t, d], k) => (
                            <div
                                key={t}
                                data-reveal="1"
                                data-delay={k * 60}
                                className="flex flex-col gap-2.5 rounded-card bg-cream p-5"
                            >
                                <Ic name={icon} size={22} />
                                <span className="font-display text-base font-semibold">{t}</span>
                                <span className="text-[13.5px] leading-[1.6] text-ink">{d}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
