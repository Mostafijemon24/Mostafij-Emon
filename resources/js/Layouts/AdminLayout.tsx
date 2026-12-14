import { Ic } from '@/Components/Site/Ic';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';

// Module registry, as in the design prototype. Add a module here + a page under Pages/Admin.
export const MODULES = [
    { key: 'overview', label: 'Overview', icon: 'layout-dashboard', group: 'Workspace', tile: '#E7F5F0', href: '/admin', desc: 'Content, SEO health, reminders and recent activity at a glance.' },
    { key: 'inquiries', label: 'Inquiries', icon: 'inbox', group: 'Workspace', tile: '#E7F5F0', href: '/admin/inquiries', desc: 'Project enquiries sent through the contact form.' },
    { key: 'pages', label: 'Pages', icon: 'file-text', group: 'Content', tile: '#E7F5F0', href: '/admin/pages', desc: 'Create, edit, publish and delete pages. Each page has its own template, slug, indexing and SEO.' },
    { key: 'content', label: 'Content library', icon: 'library', group: 'Content', tile: '#E7F5F0', href: '/admin/content/articles', desc: 'Articles, projects and products — the collections behind the Insights, Work and Products pages.' },
    { key: 'media', label: 'Media', icon: 'images', group: 'Content', tile: '#E7F5F0', href: '/admin/media', desc: 'Every image on the site, with alt text, title and caption management.' },
    { key: 'seo', label: 'SEO', icon: 'search-check', group: 'Search', tile: '#FFF6DA', href: '/admin/seo', desc: 'Per-page titles, descriptions, keyphrases, canonicals and robots directives, with live analysis.' },
    { key: 'ai', label: 'AI search', icon: 'sparkles', group: 'Search', tile: '#FFF6DA', href: '/admin/ai-search', desc: 'Entity profile, AI crawler policy, llms.txt and AI search readiness checks.' },
    { key: 'schema', label: 'Schema', icon: 'braces', group: 'Search', tile: '#FFF6DA', href: '/admin/schema', desc: 'Structured data per page with JSON-LD preview and validation.' },
    { key: 'technical', label: 'Technical SEO', icon: 'wrench', group: 'Search', tile: '#FFF6DA', href: '/admin/technical', desc: 'Sitemap, robots.txt, redirects and configuration diagnostics.' },
    { key: 'navigation', label: 'Navigation', icon: 'menu', group: 'Site', tile: '#E9EBF3', href: '/admin/navigation', desc: 'Order and visibility of the main menu.' },
    { key: 'settings', label: 'Settings', icon: 'settings', group: 'Site', tile: '#E9EBF3', href: '/admin/settings', desc: 'Website identity, contact details and default SEO values.' },
    { key: 'integrations', label: 'Integrations', icon: 'plug', group: 'Site', tile: '#E9EBF3', href: '/admin/integrations', desc: 'Connect search and analytics services. Status is shown honestly — nothing is faked.' },
    { key: 'audit', label: 'Security & audit', icon: 'shield-check', group: 'Site', tile: '#E9EBF3', href: '/admin/audit', desc: 'Admin activity log, backups and users & roles.' },
] as const;

export type ModuleKey = (typeof MODULES)[number]['key'];
const GROUPS = ['Workspace', 'Content', 'Search', 'Site'];

type Props = PropsWithChildren<{ module: ModuleKey; actions?: ReactNode; title?: string; description?: string }>;

export default function AdminLayout({ module, actions, title, description, children }: Props) {
    const { auth, adminBadges, flash } = usePage<PageProps>().props;
    const mod = MODULES.find((m) => m.key === module)!;
    const [sideOpen, setSideOpen] = useState(false);
    const [toast, setToast] = useState<{ msg: string; error: boolean } | null>(null);
    const user = auth.user;
    const readOnly = user?.role === 'viewer';

    useEffect(() => {
        const msg = flash?.success || flash?.error;
        if (!msg) return;
        setToast({ msg, error: !!flash?.error });
        const t = setTimeout(() => setToast(null), 2600);
        return () => clearTimeout(t);
    }, [flash]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSideOpen(false);
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, []);

    const badge = (key: string): { n: number; warn: boolean } | null => {
        const b = adminBadges;
        if (!b) return null;
        const n = key === 'pages' ? b.pages : key === 'content' ? b.content : key === 'media' ? b.media : key === 'inquiries' ? b.inquiries : 0;
        return n ? { n, warn: key === 'media' || key === 'inquiries' } : null;
    };

    return (
        <div className="flex min-h-screen bg-cream font-sans text-navy">
            <Head>
                <title>{`${title ?? mod.label} — Studio`}</title>
                <meta head-key="robots" name="robots" content="noindex, nofollow" />
            </Head>

            <aside
                className={`fixed left-0 top-0 z-[60] flex h-screen w-64 shrink-0 flex-col gap-1 overflow-auto border-r border-navy/[0.08] bg-white px-3.5 py-[18px] transition-transform duration-300 min-[980px]:sticky min-[980px]:translate-x-0 min-[980px]:shadow-none ${
                    sideOpen ? 'translate-x-0 shadow-[0_30px_60px_-20px_rgba(13,21,44,0.35)]' : '-translate-x-full'
                }`}
            >
                <a href="/" className="flex items-center gap-2.5 px-2 pb-[18px] pt-1 text-navy hover:text-navy">
                    <img src="/images/brand/logo.png" alt="Mostafij Emon logo" width={32} height={32} className="block h-8 w-8 shrink-0 object-contain" />
                    <span className="flex flex-col leading-[1.2]">
                        <span className="font-display text-base font-semibold">Studio</span>
                        <span className="text-[11.5px] text-muted">Content &amp; SEO</span>
                    </span>
                </a>
                {GROUPS.map((g) => (
                    <div key={g} className="flex flex-col gap-0.5 pb-2.5">
                        <span className="px-2.5 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#7A7E90]">{g}</span>
                        {MODULES.filter((m) => m.group === g).map((m) => {
                            const on = m.key === module;
                            const b = badge(m.key);
                            return (
                                <Link
                                    key={m.key}
                                    href={m.href}
                                    aria-current={on ? 'page' : undefined}
                                    className={`flex h-[42px] items-center gap-2.5 rounded-[10px] px-2 text-left text-sm text-navy transition-colors duration-150 hover:bg-cream hover:text-navy ${on ? 'bg-cream font-medium' : ''}`}
                                >
                                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors duration-200" style={{ background: on ? '#17896A' : m.tile }}>
                                        <Ic name={m.icon} size={15} invert={on} />
                                    </span>
                                    <span className="flex-1">{m.label}</span>
                                    {b && (
                                        <span className={`grid h-5 min-w-[22px] place-items-center rounded-full px-1.5 text-[11px] ${b.warn ? 'bg-[#FFF6DA] text-[#6B4E00]' : 'bg-cream text-body'}`}>
                                            {b.n}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
                <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-cream p-3">
                    <span className="h-[34px] w-[34px] shrink-0 overflow-hidden rounded-full bg-white">
                        <img src="/images/brand/portrait-hero.png" alt="" className="h-full w-full object-cover mix-blend-multiply" style={{ objectPosition: 'center 12%' }} />
                    </span>
                    <Link href="/profile" title="Your account" className="flex min-w-0 flex-1 flex-col leading-[1.25] text-navy hover:text-teal">
                        <span className="truncate text-[13.5px] font-medium">{user?.name}</span>
                        <span className="text-[11.5px] capitalize text-muted">{user?.role} · Account</span>
                    </Link>
                    <Link href={route('logout')} method="post" as="button" aria-label="Log out" title="Log out" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white">
                        <Ic name="log-out" size={15} />
                    </Link>
                </div>
            </aside>
            {sideOpen && <div onClick={() => setSideOpen(false)} className="fixed inset-0 z-[55] bg-navy/25 min-[980px]:hidden" />}

            <main className="flex min-w-0 flex-1 flex-col">
                <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-navy/[0.07] bg-cream/90 px-[clamp(14px,3vw,28px)] py-3 backdrop-blur-md">
                    <button
                        type="button"
                        onClick={() => setSideOpen(true)}
                        aria-label="Open menu"
                        className="grid h-11 w-11 place-items-center rounded-[10px] border border-navy/[0.12] bg-white min-[980px]:hidden"
                    >
                        <Ic name="menu" size={18} />
                    </button>
                    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-muted">
                        <span>{mod.group}</span>
                        <Ic name="chevron-right" size={13} />
                        <span className="text-navy">{mod.label}</span>
                    </nav>
                    <div className="ml-auto flex items-center gap-2.5">
                        {readOnly && (
                            <span className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FFF6DA] px-2.5 text-[11.5px] text-[#6B4E00]">
                                <Ic name="eye" size={13} />
                                Read-only
                            </span>
                        )}
                        <a href="/" className="flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] bg-navy px-3.5 text-[13px] text-white hover:text-white">
                            <Ic name="external-link" size={14} invert />
                            View site
                        </a>
                    </div>
                </div>

                <div className="flex w-full max-w-[1400px] flex-col gap-[22px] p-[clamp(18px,3vw,32px)]">
                    <div className="flex flex-wrap items-end justify-between gap-3.5">
                        <div className="flex flex-col gap-1.5">
                            <h1 className="m-0 font-display text-[clamp(26px,2.8vw,34px)] font-semibold">{title ?? mod.label}</h1>
                            <p className="m-0 max-w-[720px] text-sm text-muted">{description ?? mod.desc}</p>
                        </div>
                        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
                    </div>
                    <div className="flex animate-rise flex-col gap-5">{children}</div>
                </div>
            </main>

            {toast && (
                <div
                    role="status"
                    className={`fixed bottom-5 right-5 z-[100] flex max-w-[340px] animate-rise items-center gap-2.5 rounded-xl px-4 py-3 text-[13.5px] text-white shadow-[0_14px_34px_-14px_rgba(13,21,44,0.5)] ${toast.error ? 'bg-danger' : 'bg-navy'}`}
                >
                    <Ic name={toast.error ? 'circle-alert' : 'circle-check'} size={16} invert />
                    {toast.msg}
                </div>
            )}
        </div>
    );
}
