import { Ic } from '@/Components/Site/Ic';
import Seo from '@/Components/Site/Seo';
import SiteLayout from '@/Layouts/SiteLayout';
import { SeoProps } from '@/types/site';

type Block = [string, string | string[]];
type Props = { page: { title: string; blocks: Block[]; updated: string | null }; seo: SeoProps };

/** Privacy policy and Terms. The text is edited in the dashboard (Pages). */
export default function Legal({ page, seo }: Props) {
    return (
        <SiteLayout active="none">
            <Seo seo={seo} />
            <section className="px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(40px,6vw,80px)]">
                <div className="mx-auto flex max-w-[880px] flex-col gap-7">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-muted">
                        <a href="/" className="text-muted hover:text-navy">
                            Home
                        </a>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy" aria-current="page">
                            {page.title}
                        </span>
                    </nav>
                    <h1
                        data-reveal="1"
                        className="m-0 font-display text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.15]"
                    >
                        {page.title}
                    </h1>
                    {page.updated && <p className="m-0 text-[13px] text-muted">Last updated {page.updated}</p>}
                    <div className="flex flex-col gap-4 rounded-card bg-white p-[clamp(22px,3vw,36px)] shadow-card">
                        {page.blocks.map(([type, value], i) =>
                            type === 'h2' ? (
                                <h2 key={i} className="m-0 mt-3 font-display text-[22px] font-semibold">
                                    {value as string}
                                </h2>
                            ) : type === 'ul' ? (
                                <ul key={i} className="m-0 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.8] text-body">
                                    {(value as string[]).map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p key={i} className="m-0 text-[15.5px] leading-[1.85] text-body">
                                    {value as string}
                                </p>
                            ),
                        )}
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
