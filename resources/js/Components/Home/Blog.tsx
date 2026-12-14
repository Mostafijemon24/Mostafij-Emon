import { Article } from '@/types/site';
import { homePosts } from './homeData';

export default function Blog({ articles }: { articles: Article[] }) {
    const posts = homePosts(articles);

    return (
        <section
            id="blog"
            aria-labelledby="h-blog"
            className="bg-navy px-6 py-[clamp(72px,8vw,110px)]"
        >
            <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
                <div className="flex flex-col items-center gap-[18px] text-center">
                    <h2
                        id="h-blog"
                        data-reveal="1"
                        className="m-0 max-w-[820px] text-balance font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-white"
                    >
                        Expert Insights on Web Design, SEO Strategies, and Digital Marketing for Business Growth
                    </h2>
                    <p data-reveal="1" className="m-0 max-w-[860px] text-[15px] leading-[1.8] text-white">
                        Practical articles on web design, SEO and digital marketing strategies that help businesses
                        grow online.
                    </p>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-7">
                    {posts.map((b, k) => (
                        <a
                            key={b.slug}
                            href={`/insights/${b.slug}`}
                            data-reveal="1"
                            data-delay={k * 90}
                            data-cursor="Read"
                            className="flex flex-col overflow-hidden rounded-card bg-white text-navy shadow-[0_2px_18px_0_rgba(131,0,233,0)] transition-[transform,box-shadow] duration-[350ms] ease-in-out hover:-translate-y-1.5 hover:text-navy hover:shadow-[0_2px_18px_0_#8300E9]"
                        >
                            <div className="aspect-[3/2] overflow-hidden border-b border-navy/[0.06] bg-white">
                                <img
                                    src={b.img}
                                    alt={b.t}
                                    loading="lazy"
                                    decoding="async"
                                    className="box-border h-full w-full object-contain p-[clamp(12px,2vw,24px)] transition-transform duration-[800ms] ease-in-out hover:scale-[1.06]"
                                />
                            </div>
                            <div className="flex flex-1 flex-col gap-2.5 px-[22px] pb-6 pt-[22px]">
                                <h3 className="m-0 font-display text-[19px] font-semibold leading-[1.35] text-navy">
                                    {b.t}
                                </h3>
                                <span className="text-[12.5px] text-teal">{b.meta}</span>
                                <p className="m-0 flex-1 text-sm leading-[1.7] text-body">{b.d}</p>
                                <span className="mt-2 text-[12.5px] font-medium tracking-[0.06em] text-teal">
                                    READ MORE
                                </span>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
