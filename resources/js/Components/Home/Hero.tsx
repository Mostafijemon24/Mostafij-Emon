import { useSite } from '@/lib/site';
import { BRAND } from '@/lib/siteStatic';
import { MouseEvent, useEffect, useRef } from 'react';
import { scrollToId } from './homeData';

export default function Hero() {
    const site = useSite();
    const portrait = useRef<HTMLDivElement>(null);

    // Portrait drifts down slightly while the hero is on screen.
    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const onScroll = () => {
            const el = portrait.current;
            if (el && scrollY < innerHeight * 1.2) el.style.transform = `translate3d(0,${scrollY * 0.08}px,0)`;
        };
        addEventListener('scroll', onScroll, { passive: true });
        return () => removeEventListener('scroll', onScroll);
    }, []);


    const goContact = (e: MouseEvent) => {
        e.preventDefault();
        scrollToId('contact');
    };

    return (
        <section id="top" className="px-6 pb-[clamp(56px,7vw,96px)] pt-[clamp(48px,7vw,96px)]">
            <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] items-center gap-[clamp(32px,5vw,64px)]">
                <div className="flex max-w-[560px] flex-col gap-[18px]">
                    <span data-reveal="1" className="text-base text-body">
                        Hello, I Am
                    </span>
                    <h1
                        data-reveal="1"
                        data-delay="80"
                        className="m-0 font-display text-[clamp(38px,4.6vw,56px)] font-semibold leading-[1.1] text-navy"
                    >
                        Mostafij <span className="text-teal">Emon</span>
                    </h1>
                    <p
                        data-reveal="1"
                        data-delay="160"
                        className="m-0 text-[clamp(18px,1.7vw,22px)] font-normal text-navy"
                    >
                        WordPress Web Developer &amp; SEO Specialist
                    </p>
                    <p
                        data-reveal="1"
                        data-delay="240"
                        className="m-0 mt-1.5 text-pretty text-[15px] leading-[1.8] text-ink"
                    >
                        My name is Mostafij Emon, and I am a skilled and professional WordPress website developer and
                        SEO specialist. I began my professional career in 2020. Over the years, I have developed more
                        than 100 WordPress websites and completed SEO work for diverse projects — and I now build my
                        own WordPress plugins.
                    </p>
                    <div data-reveal="1" data-delay="320" className="mt-2.5 flex flex-wrap gap-3">
                        <a
                            href="#contact"
                            onClick={goContact}
                            data-magnetic="1"
                            className="flex h-12 items-center rounded-full bg-teal px-[30px] text-[13px] font-medium tracking-[0.06em] text-white transition-[transform,background-color] duration-[250ms] ease-in-out hover:bg-navy hover:text-white"
                        >
                            HIRE ME
                        </a>
                        {site.cvUrl && (
                            <a
                                href={site.cvUrl}
                                download
                                data-magnetic="1"
                                className="flex h-12 items-center rounded-full border-[1.5px] border-navy bg-transparent px-[26px] text-[13px] font-medium tracking-[0.06em] text-navy transition-[transform,background-color] duration-[250ms] ease-in-out hover:bg-white hover:text-navy"
                            >
                                DOWNLOAD CV
                            </a>
                        )}
                    </div>
                </div>
                <div data-reveal="1" data-delay="200" className="relative flex justify-center">
                    <div ref={portrait} className="relative aspect-[78/100] w-[min(100%,460px)] will-change-transform">
                        <img
                            src={BRAND.portraitHero}
                            alt="Mostafij Emon, WordPress web developer and SEO specialist"
                            width={1200}
                            height={1516}
                            fetchPriority="high"
                            className="h-full w-full object-contain mix-blend-multiply"
                        />
                    </div>
                </div>
            </div>


        </section>
    );
}
