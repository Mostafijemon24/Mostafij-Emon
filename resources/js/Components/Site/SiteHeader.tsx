import { NAV, NavKey, PLUGINS, SERVICES, useNav, useSite } from '@/lib/site';
import {
    ArrowUpRight,
    ChevronDown,
    FileText,
    FlaskConical,
    Image as ImageIcon,
    LucideIcon,
    Newspaper,
    Mail,
    Phone,
    Plug,
    Search,
    Wrench,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type Result = { label: string; kind: string; icon: LucideIcon; href: string };

// Site search index. Projects and articles join it once those pages are backed by the database.
const SEARCH_INDEX: Result[] = [
    ...NAV.map((n) => ({ label: n.label, kind: 'Page', icon: FileText, href: n.href })),
    ...SERVICES.map((s) => ({ label: s.title, kind: 'Service', icon: Wrench, href: `/services/${s.slug}` })),
    ...PLUGINS.map((p) => ({ label: p.name, kind: 'Plugin', icon: Plug, href: `/products/${p.slug}` })),
    { label: 'Case studies', kind: 'Page', icon: FileText, href: '/case-studies' },
    { label: 'Lab', kind: 'Page', icon: FlaskConical, href: '/lab' },
];

export default function SiteHeader({ active = 'home' }: { active?: NavKey }) {
    const [menu, setMenu] = useState(false);
    const [servicesOpen, setServicesOpen] = useState(false);
    const [search, setSearch] = useState(false);
    const [q, setQ] = useState('');
    const SITE = useSite();
    const NAV_ITEMS = useNav();
    const [index, setIndex] = useState<Result[]>(SEARCH_INDEX);
    const inputRef = useRef<HTMLInputElement>(null);
    const closeTimer = useRef<ReturnType<typeof setTimeout>>();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setQ('');
                setSearch(true);
            }
            if (e.key === 'Escape') {
                setSearch(false);
                setMenu(false);
                setServicesOpen(false);
            }
        };
        addEventListener('keydown', onKey);
        return () => {
            removeEventListener('keydown', onKey);
            clearTimeout(closeTimer.current);
        };
    }, []);

    useEffect(() => {
        if (!search) return;
        inputRef.current?.focus();
        if (index !== SEARCH_INDEX) return;
        // Projects, plugins and articles come from the database the first time search opens.
        fetch('/search-index.json')
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => {
                const rows = (list: { label: string; href: string }[], kind: string, icon: LucideIcon) =>
                    (list ?? []).map((x) => ({ label: x.label, kind, icon, href: x.href }));
                setIndex([
                    ...SEARCH_INDEX.filter((r) => r.kind === 'Page'),
                    ...rows(d.services, 'Service', Wrench),
                    ...rows(d.projects, 'Project', ImageIcon),
                    ...rows(d.products, 'Plugin', Plug),
                    ...rows(d.articles, 'Article', Newspaper),
                ]);
            })
            .catch(() => {});
    }, [search]);

    const results = useMemo(() => {
        const needle = q.trim().toLowerCase();
        const all = needle
            ? index.filter((r) => `${r.label} ${r.kind}`.toLowerCase().includes(needle))
            : index;
        return all.slice(0, 14);
    }, [q, index]);

    const openServices = () => {
        clearTimeout(closeTimer.current);
        setServicesOpen(true);
    };
    const closeServices = () => {
        closeTimer.current = setTimeout(() => setServicesOpen(false), 160);
    };

    return (
        <>
            <div className="h-[35px] border-b border-navy/[0.06] bg-sand">
                <div className="mx-auto flex h-full max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-1.5 px-6 text-[12.5px] text-body">
                    <a href={`tel:${SITE.phoneE164}`} className="flex items-center gap-1.5 text-body hover:text-navy">
                        <Phone size={13} color="#000" aria-hidden />
                        {SITE.phoneDisplay}
                    </a>
                    <a href={`mailto:${SITE.email}`} className="flex items-center gap-1.5 text-body hover:text-navy">
                        <Mail size={13} color="#000" aria-hidden />
                        {SITE.email}
                    </a>
                </div>
            </div>

            <header className="border-b border-navy/[0.07] bg-white/[0.92] backdrop-blur-md">
                <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between gap-5 px-6">
                    <a href="/" aria-label="Mostafij Emon — home" className="flex items-center gap-3">
                        <img
                            src="/images/brand/logo.png"
                            alt="Mostafij Emon logo"
                            width={40}
                            height={40}
                            className="block h-10 w-10 shrink-0 object-contain"
                        />
                    </a>

                    <nav aria-label="Main" className="hidden items-center gap-0.5 nav:flex">
                        {NAV_ITEMS.map((n) => {
                            const on = n.key === active;
                            const hasMenu = n.key === 'services';
                            return (
                                <div
                                    key={n.key}
                                    className="relative"
                                    onMouseEnter={hasMenu ? openServices : undefined}
                                    onMouseLeave={hasMenu ? closeServices : undefined}
                                    onFocus={hasMenu ? openServices : undefined}
                                    onBlur={hasMenu ? closeServices : undefined}
                                >
                                    <a
                                        href={n.href}
                                        aria-current={on ? 'page' : undefined}
                                        className={`relative flex h-[76px] items-center gap-[5px] whitespace-nowrap px-[11px] text-sm transition-colors duration-200 hover:text-teal ${on ? 'text-teal' : 'text-navy'}`}
                                    >
                                        {n.label}
                                        {hasMenu && <ChevronDown size={13} color="#000" aria-hidden />}
                                        <span
                                            className={`absolute bottom-[22px] left-[11px] right-[11px] h-0.5 origin-left rounded-sm bg-teal transition-transform duration-300 ${on ? 'scale-x-100' : 'scale-x-0'}`}
                                        />
                                    </a>
                                    {hasMenu && servicesOpen && (
                                        <div className="absolute left-1/2 top-[70px] z-[5] grid w-[580px] -translate-x-1/2 grid-cols-2 gap-1 rounded-[10px] border border-navy/[0.08] bg-white p-3.5 shadow-[0_24px_50px_-20px_rgba(13,21,44,0.25)]">
                                            {SERVICES.map((s) => (
                                                <a
                                                    key={s.slug}
                                                    href={`/services/${s.slug}`}
                                                    className="flex items-center gap-3 rounded-lg p-2 text-navy transition-colors duration-200 hover:bg-cream"
                                                >
                                                    <span className="h-[38px] w-[52px] shrink-0 overflow-hidden rounded-md border border-navy/[0.08] bg-white">
                                                        <img
                                                            src={`/images/illustrations/${s.img}.webp`}
                                                            alt=""
                                                            loading="lazy"
                                                            className="h-full w-full object-contain"
                                                        />
                                                    </span>
                                                    <span className="text-[13.5px] font-medium leading-[1.3]">{s.title}</span>
                                                </a>
                                            ))}
                                            <a
                                                href="/services"
                                                className="col-span-full mt-1.5 rounded-lg bg-cream p-2.5 text-center text-[13px] font-medium text-teal hover:text-navy"
                                            >
                                                View all services →
                                            </a>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                setQ('');
                                setSearch(true);
                            }}
                            aria-label="Search the site"
                            className="grid h-[42px] w-[42px] place-items-center rounded-full border border-navy/[0.12] bg-transparent"
                        >
                            <Search size={16} color="#000" aria-hidden />
                        </button>
                        <a
                            data-magnetic="1"
                            href="/contact"
                            className="hidden h-11 items-center whitespace-nowrap rounded-full bg-teal px-6 text-[13px] font-medium tracking-[0.06em] text-white transition-[transform,background-color] duration-[250ms] ease-in-out hover:bg-navy hover:text-white nav:flex"
                        >
                            HIRE ME
                        </a>
                        <button
                            type="button"
                            onClick={() => setMenu(!menu)}
                            aria-label="Menu"
                            aria-expanded={menu}
                            className="h-11 w-11 rounded-full border-0 bg-navy text-base text-white nav:hidden"
                        >
                            {menu ? '✕' : '☰'}
                        </button>
                    </div>
                </div>
            </header>

            {menu && (
                <div className="fixed inset-x-0 bottom-0 top-[111px] z-[45] flex flex-col overflow-auto bg-white px-6 pb-8 pt-4 nav:hidden">
                    {NAV_ITEMS.map((n) => (
                        <a
                            key={n.key}
                            href={n.href}
                            className={`flex items-center justify-between border-b border-navy/[0.08] py-4 font-display text-[22px] font-semibold ${n.key === active ? 'text-teal' : 'text-navy'}`}
                        >
                            {n.label}
                            <ArrowUpRight size={18} color="#000" aria-hidden />
                        </a>
                    ))}
                    <a
                        href="/contact"
                        className="mt-6 flex h-[52px] shrink-0 items-center justify-center rounded-full bg-teal text-sm font-medium tracking-[0.06em] text-white hover:text-white"
                    >
                        HIRE ME
                    </a>
                </div>
            )}

            {search && (
                <div
                    onClick={() => setSearch(false)}
                    className="fixed inset-0 z-[400] flex items-start justify-center bg-navy/25 px-4 pb-4 pt-[12vh] backdrop-blur-[4px]"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Search"
                        className="w-full max-w-[600px] overflow-hidden rounded-xl bg-white shadow-[0_40px_80px_-30px_rgba(13,21,44,0.5)]"
                    >
                        <div className="flex items-center gap-3 border-b border-navy/[0.08] px-5 py-4">
                            <Search size={18} color="#000" aria-hidden />
                            <input
                                ref={inputRef}
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                aria-label="Search the site"
                                placeholder="Search pages, services, projects, plugins, articles…"
                                className="flex-1 border-0 bg-transparent p-0 text-base text-navy outline-none placeholder:text-muted focus:ring-0"
                            />
                            <span className="rounded-md bg-cream px-2 py-1 text-[11px] text-muted">esc</span>
                        </div>
                        <div className="max-h-[52vh] overflow-auto p-2">
                            {results.map((r) => (
                                <a
                                    key={r.kind + r.href}
                                    href={r.href}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-navy hover:bg-cream"
                                >
                                    <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-lg bg-cream">
                                        <r.icon size={16} color="#000" aria-hidden />
                                    </span>
                                    <span className="flex-1 text-[14.5px]">{r.label}</span>
                                    <span className="text-[11.5px] text-muted">{r.kind}</span>
                                </a>
                            ))}
                            {results.length === 0 && (
                                <div className="p-7 text-center text-sm text-muted">No matches.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
