import { Card, Empty } from '@/Components/Admin/ui';
import { Ic } from '@/Components/Site/Ic';
import AdminLayout from '@/Layouts/AdminLayout';
import { AdminPage, ago, scoreOf } from '@/lib/seoChecks';
import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

type Counts = {
    articles: number;
    projects: number;
    products: number;
    media: number;
    missingAlt: number;
    redirects: number;
    integrations: number;
    integrationsTotal: number;
    newInquiries: number;
};
type InquiryRow = { id: number; name: string; email: string; service: string; budget: string; created_at: string; read_at: string | null };
type ActivityRow = { id: number; action: string; subject: string | null; created_at: string; user: { id: number; name: string } | null };

const SUBJECT_ICON: Record<string, string> = {
    Content: 'file-text',
    Media: 'images',
    Inquiries: 'inbox',
    Site: 'settings',
    Integrations: 'plug',
    SEO: 'search-check',
    Auth: 'log-in',
};

export default function Overview({ pages, counts, inquiries, activity }: { pages: AdminPage[]; counts: Counts; inquiries: InquiryRow[]; activity: ActivityRow[] }) {
    const published = pages.filter((p) => p.status === 'published').length;
    const scores = pages.map(scoreOf);
    const health = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const healthColor = health >= 80 ? '#17896A' : health >= 55 ? '#D9A21B' : '#B3261E';
    const healthRows: [string, string, number][] = [
        ['#17896A', 'Good (80+)', scores.filter((s) => s >= 80).length],
        ['#D9A21B', 'Needs work (55–79)', scores.filter((s) => s >= 55 && s < 80).length],
        ['#B3261E', 'Poor (under 55)', scores.filter((s) => s < 55).length],
    ];

    const stats: { icon: string; label: string; v: number; sub?: string; href: string; tile: string }[] = [
        { icon: 'file-text', label: 'Pages', v: pages.length, sub: `${published} published · ${pages.length - published} draft`, href: '/admin/pages', tile: '#E7F5F0' },
        { icon: 'newspaper', label: 'Articles', v: counts.articles, href: '/admin/content/articles', tile: '#E7F5F0' },
        { icon: 'briefcase', label: 'Projects', v: counts.projects, href: '/admin/content/projects', tile: '#E7F5F0' },
        { icon: 'package', label: 'Products', v: counts.products, href: '/admin/content/products', tile: '#FFF6DA' },
        { icon: 'images', label: 'Media files', v: counts.media, sub: counts.missingAlt ? `${counts.missingAlt} missing alt text` : 'All have alt text', href: '/admin/media', tile: '#E9EBF3' },
        { icon: 'inbox', label: 'New enquiries', v: counts.newInquiries, sub: counts.newInquiries ? 'Unread' : 'All read', href: '/admin/inquiries', tile: counts.newInquiries ? '#FFF6DA' : '#E9EBF3' },
    ];

    const quick: { icon: string; label: string; href: string; external?: boolean }[] = [
        { icon: 'plus', label: 'New page', href: '/admin/pages?new=1' },
        { icon: 'newspaper', label: 'New article', href: '/admin/content/articles?new=1' },
        { icon: 'upload', label: 'Upload media', href: '/admin/media' },
        { icon: 'external-link', label: 'View site', href: '/', external: true },
    ];

    // "Needs attention" — built only from real data.
    const attention: { icon: string; bg: string; t: string; d: string; href: string }[] = [];
    if (counts.newInquiries)
        attention.push({ icon: 'inbox', bg: '#FFF6DA', t: `${counts.newInquiries} unread ${counts.newInquiries === 1 ? 'enquiry' : 'enquiries'}`, d: 'Reply while the lead is warm', href: '/admin/inquiries' });
    const noDesc = pages.filter((p) => p.status === 'published' && !p.meta_description.trim());
    noDesc.slice(0, 4).forEach((p) => attention.push({ icon: 'text-cursor-input', bg: '#FFF6DA', t: `Add a meta description to “${p.title}”`, d: 'Published without a description', href: `/admin/seo?page=${p.id}` }));
    if (noDesc.length > 4) attention.push({ icon: 'text-cursor-input', bg: '#FFF6DA', t: `${noDesc.length - 4} more pages without a meta description`, d: 'Open the SEO module to fix them', href: '/admin/seo' });
    if (counts.missingAlt)
        attention.push({ icon: 'image', bg: '#E7F5F0', t: `${counts.missingAlt} ${counts.missingAlt === 1 ? 'image needs' : 'images need'} alt text`, d: 'Improves accessibility and image SEO', href: '/admin/media?filter=missing-alt' });
    if (counts.integrationsTotal && counts.integrations < counts.integrationsTotal)
        attention.push({ icon: 'plug', bg: '#E9EBF3', t: `${counts.integrations} of ${counts.integrationsTotal} integrations connected`, d: 'Connect search and analytics services', href: '/admin/integrations' });

    return (
        <AdminLayout module="overview">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,170px),1fr))] gap-3">
                {stats.map((s) => (
                    <Link
                        key={s.label}
                        href={s.href}
                        className="flex flex-col gap-3 rounded-[14px] border border-navy/[0.07] bg-white p-[18px] text-navy transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:text-navy hover:shadow-[0_14px_30px_-16px_rgba(13,21,44,0.25)]"
                    >
                        <span className="flex items-center justify-between">
                            <span className="grid h-[38px] w-[38px] place-items-center rounded-[10px]" style={{ background: s.tile }}>
                                <Ic name={s.icon} size={18} />
                            </span>
                            <Ic name="arrow-up-right" size={15} />
                        </span>
                        <span className="font-display text-[30px] font-semibold leading-none">{s.v}</span>
                        <span className="flex flex-col gap-0.5">
                            <span className="text-[13px] text-body">{s.label}</span>
                            {s.sub && <span className="text-[11.5px] text-muted">{s.sub}</span>}
                        </span>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-4">
                <section className="flex flex-wrap items-center gap-[22px] rounded-[14px] border border-navy/[0.07] bg-white p-[22px]">
                    <div
                        className="relative grid h-[140px] w-[140px] shrink-0 place-items-center rounded-full"
                        style={{ background: `conic-gradient(${healthColor} ${health * 3.6}deg, #F4F5F8 0)` }}
                        role="img"
                        aria-label={`Average SEO score ${health} out of 100`}
                    >
                        <span className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                            <span className="font-display text-[34px] font-semibold leading-none">{pages.length ? health : '—'}</span>
                            <span className="text-[11.5px] text-muted">avg SEO score</span>
                        </span>
                    </div>
                    <div className="flex min-w-[180px] flex-1 flex-col gap-2.5">
                        <h2 className="m-0 font-display text-[17px] font-semibold">SEO health</h2>
                        <p className="m-0 text-[13px] leading-relaxed text-muted">
                            Average of the on-page checks across {pages.length} pages. It is a guide, not a ranking guarantee.
                        </p>
                        {healthRows.map(([c, l, n]) => (
                            <span key={l} className="flex items-center gap-2 text-[13px]">
                                <span className="h-2 w-2 rounded-full" style={{ background: c }} />
                                {l}
                                <span className="ml-auto text-muted">{n}</span>
                            </span>
                        ))}
                        <Link href="/admin/seo" className="inline-flex h-9 items-center self-start rounded-full bg-teal px-3.5 text-[12.5px] text-white hover:text-white">
                            Fix issues
                        </Link>
                    </div>
                </section>

                <Card title="Quick actions">
                    <div className="grid grid-cols-2 gap-2">
                        {quick.map((q) => {
                            const cls = 'flex items-center gap-2.5 rounded-[10px] border border-navy/[0.08] bg-[#F8F9FB] p-3 text-left text-[13px] text-navy hover:bg-cream hover:text-navy';
                            const inner = (
                                <>
                                    <Ic name={q.icon} size={16} />
                                    {q.label}
                                </>
                            );
                            return q.external ? (
                                <a key={q.label} href={q.href} target="_blank" rel="noreferrer" className={cls}>
                                    {inner}
                                </a>
                            ) : (
                                <Link key={q.label} href={q.href} className={cls}>
                                    {inner}
                                </Link>
                            );
                        })}
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-4">
                <ListCard title="Needs attention">
                    {attention.length === 0 && <p className="m-0 border-t border-navy/[0.07] py-3 text-[13px] text-muted">Nothing needs attention right now.</p>}
                    {attention.map((r) => (
                        <Link key={r.t} href={r.href} className="flex items-center gap-3 border-t border-navy/[0.07] py-3 text-navy hover:text-navy">
                            <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px]" style={{ background: r.bg }}>
                                <Ic name={r.icon} size={16} />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="text-[13.5px]">{r.t}</span>
                                <span className="text-xs text-muted">{r.d}</span>
                            </span>
                            <Ic name="chevron-right" size={15} />
                        </Link>
                    ))}
                </ListCard>

                <ListCard
                    title="Latest enquiries"
                    aside={
                        <Link href="/admin/inquiries" className="text-[12.5px] text-teal">
                            View all
                        </Link>
                    }
                >
                    {inquiries.length === 0 && (
                        <div className="border-t border-navy/[0.07] pt-3">
                            <Empty icon="inbox">No enquiries yet. They arrive here from the contact form.</Empty>
                        </div>
                    )}
                    {inquiries.map((q) => (
                        <Link key={q.id} href={`/admin/inquiries?open=${q.id}`} className="flex items-center gap-3 border-t border-navy/[0.07] py-3 text-navy hover:text-navy">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${q.read_at ? 'bg-transparent' : 'bg-teal'}`} aria-label={q.read_at ? undefined : 'Unread'} />
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className={`truncate text-[13.5px] ${q.read_at ? '' : 'font-semibold'}`}>{q.name}</span>
                                <span className="truncate text-xs text-muted">
                                    {q.service} · {q.budget}
                                </span>
                            </span>
                            <span className="whitespace-nowrap text-[11.5px] text-muted">{ago(q.created_at)}</span>
                        </Link>
                    ))}
                </ListCard>
            </div>

            <ListCard
                title="Recent activity"
                aside={
                    <Link href="/admin/audit" className="text-[12.5px] text-teal">
                        Audit log
                    </Link>
                }
            >
                {activity.length === 0 && <p className="m-0 border-t border-navy/[0.07] py-3 text-[13px] text-muted">No activity recorded yet.</p>}
                {activity.map((l) => (
                    <div key={l.id} className="grid grid-cols-[28px_1fr_auto] items-center gap-2.5 border-t border-navy/[0.07] py-2.5">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-cream">
                            <Ic name={SUBJECT_ICON[l.subject ?? ''] ?? 'activity'} size={13} />
                        </span>
                        <span className="flex min-w-0 flex-col">
                            <span className="text-[13px] leading-snug">{l.action}</span>
                            <span className="text-[11.5px] text-muted">
                                {l.user?.name ?? 'System'}
                                {l.subject ? ` · ${l.subject}` : ''}
                            </span>
                        </span>
                        <span className="whitespace-nowrap text-[11.5px] text-muted">{ago(l.created_at)}</span>
                    </div>
                ))}
            </ListCard>
        </AdminLayout>
    );
}

function ListCard({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
    return (
        <section className="flex flex-col rounded-[14px] border border-navy/[0.07] bg-white p-[22px]">
            <div className="flex items-center justify-between gap-2 pb-2">
                <h2 className="m-0 font-display text-[17px] font-semibold">{title}</h2>
                {aside}
            </div>
            {children}
        </section>
    );
}
