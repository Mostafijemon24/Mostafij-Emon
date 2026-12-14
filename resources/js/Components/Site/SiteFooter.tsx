import { PLUGINS, useSite } from "@/lib/site";
import {
    Github,
    Globe,
    Linkedin,
    LucideIcon,
    Mail,
    MessageCircle,
    Phone,
} from "lucide-react";

const linkClass = "text-sm text-ink hover:text-navy";
const headingClass = "font-display text-base font-semibold text-navy";

function Social({
    href,
    label,
    icon: Icon,
}: {
    href: string;
    label: string;
    icon: LucideIcon;
}) {
    const external = href.startsWith("http");
    return (
        <a
            href={href}
            aria-label={label}
            {...(external ? { target: "_blank", rel: "noopener" } : {})}
            className="grid h-10 w-10 place-items-center rounded-full border border-navy/[0.14]"
        >
            <Icon size={16} color="#000" aria-hidden />
        </a>
    );
}

export default function SiteFooter({ hideCta = false }: { hideCta?: boolean }) {
    const SITE = useSite();
    return (
        <>
            {!hideCta && (
                <section className="px-6">
                    <div
                        data-reveal="1"
                        className="relative mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 overflow-hidden rounded-card bg-teal p-[clamp(28px,4vw,48px)] text-white"
                    >
                        <span className="absolute -right-[60px] -top-[60px] h-60 w-60 rounded-full border border-white/20" />
                        <span className="absolute right-[30px] top-[30px] h-[120px] w-[120px] rounded-full border border-white/[0.18]" />
                        <div className="relative flex max-w-[640px] flex-col gap-2">
                            <h2 className="m-0 font-display text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.2]">
                                Have a project in mind? Let's build it together.
                            </h2>
                            <p className="m-0 text-[15px] leading-[1.7] text-mint-soft">
                                Websites, SEO, custom plugins and AI tools —
                                tell me what you need and I'll reply within two
                                business days.
                            </p>
                        </div>
                        <a
                            data-magnetic="1"
                            href="/contact"
                            className="relative flex h-[50px] items-center rounded-full bg-sun px-[30px] text-[13px] font-medium tracking-[0.06em] text-navy transition-transform duration-[250ms] ease-in-out hover:text-navy"
                        >
                            START A PROJECT
                        </a>
                    </div>
                </section>
            )}

            <footer
                className={`${hideCta ? "" : "mt-[clamp(56px,7vw,96px)] "}border-t border-navy/[0.08] bg-white px-6 pb-10 pt-14`}
            >
                <div className="mx-auto flex max-w-[1200px] flex-col gap-10">
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-8">
                        <div className="flex flex-col gap-3.5">
                            <span className="font-display text-xl font-semibold text-navy">
                                {SITE.name}
                            </span>
                            <span className="text-sm leading-[1.7] text-ink">
                                WordPress web developer, SEO specialist and
                                WordPress.org plugin author.
                            </span>
                            <div className="flex gap-2">
                                <Social
                                    href={SITE.github}
                                    label="GitHub"
                                    icon={Github}
                                />
                                <Social
                                    href={SITE.wordpressOrg}
                                    label="WordPress.org"
                                    icon={Globe}
                                />
                                <Social
                                    href={SITE.linkedin}
                                    label="LinkedIn"
                                    icon={Linkedin}
                                />
                                <Social
                                    href={`mailto:${SITE.email}`}
                                    label="Email"
                                    icon={Mail}
                                />
                            </div>
                        </div>
                        <nav
                            aria-label="Pages"
                            className="flex flex-col gap-2.5"
                        >
                            <span className={headingClass}>Pages</span>
                            <a href="/about" className={linkClass}>
                                About
                            </a>
                            <a href="/work" className={linkClass}>
                                Work
                            </a>
                            <a href="/case-studies" className={linkClass}>
                                Case studies
                            </a>
                            <a href="/engineering" className={linkClass}>
                                Engineering
                            </a>
                            <a href="/lab" className={linkClass}>
                                Lab
                            </a>
                            <a href="/insights" className={linkClass}>
                                Insights
                            </a>
                        </nav>
                        <nav
                            aria-label="Services"
                            className="flex flex-col gap-2.5"
                        >
                            <span className={headingClass}>Services</span>
                            <a
                                href="/services/website-design"
                                className={linkClass}
                            >
                                Website design
                            </a>
                            <a href="/services/seo" className={linkClass}>
                                SEO
                            </a>
                            <a
                                href="/services/google-business-profile"
                                className={linkClass}
                            >
                                Google Business Profile
                            </a>
                            <a
                                href="/services/website-maintenance"
                                className={linkClass}
                            >
                                Maintenance
                            </a>
                            <a href="/services/ecommerce" className={linkClass}>
                                E-commerce
                            </a>
                        </nav>
                        <nav
                            aria-label="Plugins"
                            className="flex flex-col gap-2.5"
                        >
                            <span className={headingClass}>Plugins</span>
                            {PLUGINS.map((p) => (
                                <a
                                    key={p.slug}
                                    href={`/products/${p.slug}`}
                                    className={linkClass}
                                >
                                    {p.name}
                                </a>
                            ))}
                        </nav>
                        <div className="flex flex-col gap-2.5">
                            <span className={headingClass}>Contact</span>
                            <a
                                href={`mailto:${SITE.email}`}
                                className={`${linkClass} whitespace-nowrap`}
                            >
                                {SITE.email}
                            </a>
                            <a
                                href={`tel:${SITE.phoneE164}`}
                                className={`${linkClass} flex items-center gap-2`}
                            >
                                <Phone size={14} color="#000" aria-hidden />
                                {SITE.phoneDisplay}
                            </a>
                            <a
                                href={SITE.whatsapp}
                                target="_blank"
                                rel="noopener"
                                className={`${linkClass} flex items-center gap-2`}
                            >
                                <MessageCircle
                                    size={14}
                                    color="#000"
                                    aria-hidden
                                />
                                WhatsApp
                            </a>
                            <span className="text-sm text-ink">
                                Bangladesh · Remote worldwide
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-between gap-3 border-t border-navy/[0.08] pt-6 text-[13px] text-muted">
                        <span>
                            © {new Date().getFullYear()} Mostafij Emon. All
                            rights reserved.
                        </span>
                        <div className="flex gap-[18px]">
                            <a
                                href="/privacy-policy"
                                className="text-muted hover:text-navy"
                            >
                                Privacy policy
                            </a>
                            <a
                                href="/terms"
                                className="text-muted hover:text-navy"
                            >
                                Terms
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
}
