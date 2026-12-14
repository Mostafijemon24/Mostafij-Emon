import { Ic } from '@/Components/Site/Ic';
import { Service } from '@/types/site';
import { serviceText } from './homeData';

export default function Expertise({ services }: { services: Service[] }) {
    return (
        <section id="services" aria-labelledby="h-services" className="px-6 py-[clamp(72px,8vw,110px)]">
            <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
                <div className="flex flex-col items-center gap-[18px] text-center">
                    <h2
                        id="h-services"
                        data-reveal="1"
                        className="m-0 max-w-[720px] text-balance font-display text-[clamp(28px,3vw,38px)] font-semibold leading-[1.25] text-navy"
                    >
                        My Expertise Digital Solutions for Your Business Growth
                    </h2>
                    <p data-reveal="1" className="m-0 max-w-[860px] text-pretty text-[15px] leading-[1.8] text-ink">
                        I offer a range of professional services to help your business thrive in the digital world —
                        from professional website design to SEO optimization, Google Business Profile setup, social
                        media marketing and custom WordPress development.
                    </p>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,255px),1fr))] gap-6">
                    {services.map((s, i) => (
                        <a
                            key={s.slug}
                            href={`/services/${s.slug}`}
                            data-reveal="1"
                            data-delay={(i % 4) * 80}
                            data-cursor="Open"
                            className="flex flex-col gap-3.5 rounded-card bg-white px-6 pb-[26px] pt-6 text-navy shadow-[0_2px_18px_0_rgba(131,0,233,0.10)] transition-[transform,box-shadow] duration-[350ms] ease-in-out hover:-translate-y-1.5 hover:text-navy hover:shadow-[0_8px_28px_0_rgba(131,0,233,0.16)]"
                        >
                            <div className="grid h-[150px] place-items-center overflow-hidden">
                                <img
                                    src={s.img}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="max-h-full max-w-full object-contain transition-transform duration-500 ease-in-out hover:scale-[1.06]"
                                />
                            </div>
                            <h3 className="m-0 mt-2 font-display text-[19px] font-semibold leading-[1.3] text-navy">
                                {s.t}
                            </h3>
                            <p className="m-0 flex-1 text-[14.5px] leading-[1.7] text-body">{serviceText(s)}</p>
                            <span className="mt-2.5 flex items-center gap-1.5 text-[12.5px] font-medium tracking-[0.06em] text-navy">
                                LEARN MORE <Ic name="arrow-up-right" size={14} />
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
